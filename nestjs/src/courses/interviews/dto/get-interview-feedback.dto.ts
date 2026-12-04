import type { JsonObject } from 'type-fest';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class InterviewFeedbackDto {
  constructor(data: {
    feedback: {
      json: JsonObject;
      version: number;
    } | null;
    isCompleted: boolean;
    maxScore: number;
  }) {
    this.version = data.feedback?.version;
    this.json = data.feedback?.json;
    this.maxScore = data.maxScore;
    this.isCompleted = data.isCompleted ?? false;
  }

  @IsNumber()
  @ApiProperty({ required: false })
  version?: number;

  @ApiProperty({ required: false })
  @IsNotEmpty()
  json?: JsonObject;

  @ApiProperty()
  @IsNotEmpty()
  isCompleted: boolean;

  @ApiProperty()
  @IsNotEmpty()
  maxScore: number;
}
