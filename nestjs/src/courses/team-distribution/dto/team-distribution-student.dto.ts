import { Student } from '@entities/index';
import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { PersonDto } from 'src/core/dto';
import { PaginationMeta } from 'src/core/paginate';
import { PaginationMetaDto } from 'src/core/paginate/dto/Paginate.dto';
import { Discord } from 'src/profile/dto';

export class TeamDistributionStudentDto {
  constructor(student: Student) {
    this.id = student.id;
    this.fullName = PersonDto.getName({ firstName: student.user.firstName, lastName: student.user.lastName });
    this.cvLink = student.user.cvLink ?? undefined;
    this.discord = student.user.discord;
    this.telegram = student.user.contactsTelegram ?? undefined;
    this.email = student.user.contactsEmail ?? undefined;
    this.githubId = student.user.githubId;
    this.rank = student.rank;
    this.totalScore = student.totalScore;
    this.location = `${student.user.cityName ? `${student.user.cityName},` : ''}${
      student.user.countryName ? ` ${student.user.countryName}` : ''
    }`;
    this.cvUuid = student.user.resume?.find(e => e.userId === student.user.id)?.uuid ?? undefined;
  }

  @ApiProperty()
  public id: number;

  @ApiProperty()
  public fullName: string;

  @ApiProperty()
  public cvLink?: string;

  @ApiProperty({ nullable: true, type: Discord })
  discord: Discord | null;

  @ApiProperty()
  public telegram?: string;

  @ApiProperty()
  public email?: string;

  @ApiProperty()
  public githubId: string;

  @ApiProperty()
  public rank: number;

  @ApiProperty()
  public totalScore: number;

  @ApiProperty()
  public location: string;

  @ApiProperty()
  public cvUuid?: string;
}

@ApiSchema({ description: 'A page of students who have no team' })
export class StudentsWithoutTeamDto {
  constructor(students: Student[], paginationMeta: PaginationMeta) {
    this.content = students.map(s => new TeamDistributionStudentDto(s));
    this.pagination = new PaginationMetaDto(paginationMeta);
  }

  @ApiProperty({ type: [TeamDistributionStudentDto], description: 'Students on this page' })
  content: TeamDistributionStudentDto[];

  @ApiProperty({ type: PaginationMetaDto, description: 'Page size and totals' })
  pagination: PaginationMetaDto;
}
