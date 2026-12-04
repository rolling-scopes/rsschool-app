import { Student, TeamDistributionStudent } from '@entities/index';
import { TeamDistribution } from '@entities/teamDistribution';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamService } from './team.service';
import { WriteScoreService } from '../score';

export enum registrationStatusEnum {
  Available = 'available',
  Unavailable = 'unavailable',
  Future = 'future',
  Completed = 'completed',
  Distributed = 'distributed',
  Closed = 'closed',
}

@Injectable()
export class TeamDistributionService {
  constructor(
    @InjectRepository(TeamDistribution)
    private repository: Repository<TeamDistribution>,

    @InjectRepository(TeamDistributionStudent)
    private teamDistributionStudentRepository: Repository<TeamDistributionStudent>,

    private teamService: TeamService,

    private writeScoreService: WriteScoreService,
  ) {}

  public async create(data: Partial<TeamDistribution>) {
    return this.repository.save(data);
  }

  private isStudentUnavailable(student: Student, distribution: TeamDistribution) {
    return student.isExpelled || distribution.minTotalScore > student.totalScore;
  }

  public addStatusToDistribution(distribution: TeamDistribution, student: Student | null) {
    if (student == null || this.isStudentUnavailable(student, distribution)) {
      return Object.assign(new TeamDistribution(), distribution, {
        registrationStatus: registrationStatusEnum.Unavailable,
      });
    }

    const currTimestampUTC = new Date();
    const distributionStartDate = new Date(distribution.startDate);

    if (currTimestampUTC < distributionStartDate) {
      return Object.assign(new TeamDistribution(), distribution, { registrationStatus: registrationStatusEnum.Future });
    }

    if (student.teamDistributionStudents?.find(el => el.teamDistributionId === distribution.id)?.distributed) {
      return Object.assign(new TeamDistribution(), distribution, {
        registrationStatus: registrationStatusEnum.Distributed,
      });
    }

    if (student.teamDistributionStudents?.find(el => el.teamDistributionId === distribution.id)?.active) {
      return Object.assign(new TeamDistribution(), distribution, {
        registrationStatus: registrationStatusEnum.Completed,
      });
    }

    const distributionEndDate = new Date(distribution.endDate);
    if (currTimestampUTC <= distributionEndDate && currTimestampUTC >= distributionStartDate) {
      return Object.assign(new TeamDistribution(), distribution, {
        registrationStatus: registrationStatusEnum.Available,
      });
    }

    if (currTimestampUTC > distributionEndDate) {
      return Object.assign(new TeamDistribution(), distribution, { registrationStatus: registrationStatusEnum.Closed });
    }

    return Object.assign(new TeamDistribution(), distribution, {
      registrationStatus: registrationStatusEnum.Unavailable,
    });
  }

  public async findByCourseId(courseId: number) {
    return this.repository.find({
      where: { courseId },
      order: {
        startDate: 'ASC',
      },
    });
  }

  public getById(id: number) {
    return this.repository.findOneOrFail({ where: { id } });
  }

  public async getDistributionDetailedById(id: number) {
    const [teamDistribution, teamsCount, studentsWithoutTeamCount] = await Promise.all([
      this.repository.findOneOrFail({
        where: {
          id,
        },
      }),
      this.teamService.getCountByDistributionId(id),
      this.teamDistributionStudentRepository.count({
        where: { teamDistributionId: id, active: true, distributed: false },
      }),
    ]);
    return { teamDistribution, teamsCount, studentsWithoutTeamCount };
  }

  public async update(id: number, teamDistribution: Partial<TeamDistribution>) {
    return this.repository.update(id, teamDistribution);
  }

  public async remove(id: number) {
    await this.repository.delete(id);
  }

  private async getTeamDistributionStudentsWithScore(teamDistributionId: number, taskId: number) {
    const teamDistributionStudentsWithScore = await this.teamDistributionStudentRepository
      .createQueryBuilder('tds')
      .leftJoinAndSelect('tds.student', 'student')
      .leftJoinAndSelect('student.taskResults', 'tr')
      .where('tds.teamDistributionId = :teamDistributionId', { teamDistributionId })
      .andWhere('tr.courseTaskId = :taskId', { taskId })
      .andWhere('tr.score > 0')
      .getMany();
    return teamDistributionStudentsWithScore;
  }

  public async submitScore(teamDistributionId: number, taskId: number) {
    const allTeams = await this.teamService.findAllByDistributionId(teamDistributionId);
    const studentsWithScore = await this.getTeamDistributionStudentsWithScore(teamDistributionId, taskId);

    const newStudentTaskResults = allTeams.flatMap(team => {
      const studentsIds = team.students.map(el => el.id);
      const studentsWithTaskResultsInTeam = studentsWithScore.filter(el => studentsIds.includes(el.studentId));

      const taskResults = studentsWithTaskResultsInTeam.map(el => el.student.taskResults?.[0]);
      const maxScore = taskResults.length ? Math.max(...taskResults.map(taskResult => taskResult?.score ?? 0)) : 0;
      const taskResultWithMaxScore = taskResults.find(taskResult => taskResult?.score === maxScore);

      const studentsWithoutMaxScore = team.students.filter(student => student.id !== taskResultWithMaxScore?.studentId);

      const newTaskResults = studentsWithoutMaxScore.map(student => {
        return {
          studentId: student.id,
          data: {
            score: taskResultWithMaxScore?.score ?? 0,
            courseTaskId: taskId,
            comment: taskResultWithMaxScore?.comment ?? 'Cross-Check score',
          },
        };
      });
      return newTaskResults;
    });

    await Promise.all(
      newStudentTaskResults.map(taskResult =>
        this.writeScoreService.saveScore(taskResult.studentId, taskId, taskResult.data),
      ),
    );
  }
}
