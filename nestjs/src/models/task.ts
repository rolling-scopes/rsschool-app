import type { TaskAttributes } from '@entities/task-attributes';
import {
  Entity,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  JoinColumn,
  ManyToOne,
  OneToOne,
  DeleteDateColumn,
} from 'typeorm';
import { CourseTask } from './courseTask';
import { Discipline } from './discipline';
import { TaskCriteria } from './taskCriteria';

export enum TaskType {
  JSTask = 'jstask',
  KotlinTask = 'kotlintask',
  ObjcTask = 'objctask',
  HtmlTask = 'htmltask',
  IPynb = 'ipynb',
  SelfEducation = 'selfeducation',
  Codewars = 'codewars',
  Test = 'test',
  CodeJam = 'codejam',
  Interview = 'interview',
  StageInterview = 'stage-interview',
  CVHtml = 'cv:html',
  CVMarkdown = 'cv:markdown',
}

@Entity()
export class Task {
  @PrimaryGeneratedColumn() id: number;

  @CreateDateColumn()
  createdDate: string;

  @UpdateDateColumn()
  updatedDate: string;

  @DeleteDateColumn()
  deletedDate: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  descriptionUrl: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  githubPrRequired: boolean;

  @OneToMany(_ => CourseTask, (courseTask: CourseTask) => courseTask.task, { nullable: true })
  courseTasks: CourseTask[] | null;

  @Column({ nullable: true })
  verification: 'auto' | 'manual';

  @Column({ nullable: true })
  githubRepoName: string;

  @Column({ nullable: true })
  sourceGithubRepoUrl: string;

  @Column({ nullable: true })
  type: TaskType;

  @Column({ default: false })
  useJury: boolean;

  @Column({ default: false })
  allowStudentArtefacts: boolean;

  @Column({ type: 'simple-array', default: '' })
  tags: string[];

  @Column({ type: 'simple-array', default: '' })
  skills: string[];

  @ManyToOne(() => Discipline, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'disciplineId' })
  discipline: Discipline | null;

  @Column({ nullable: true })
  disciplineId: number | null;

  @Column({ type: 'json', default: {} })
  attributes: TaskAttributes;

  @OneToOne(() => TaskCriteria, (taskCriteria: TaskCriteria) => taskCriteria.taskId, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'criteriaId' })
  criteria: TaskCriteria;
}
