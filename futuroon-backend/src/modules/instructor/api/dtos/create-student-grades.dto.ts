import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { CreateStudentGradeResult } from '../../core/ports/instructor-repository.port';

class CreateStudentGradeDto {
  @ApiProperty({ example: 'uuid' })
  @IsString({ message: 'enrollmentId deve ser uma string.' })
  @IsNotEmpty({ message: 'enrollmentId é obrigatório.' })
  enrollmentId: string;

  @ApiProperty({ example: 85.5 })
  @Type(() => Number)
  @IsNumber({}, { message: 'score deve ser numérico.' })
  @Min(0, { message: 'score deve ser no mínimo 0.' })
  @Max(100, { message: 'score deve ser no máximo 100.' })
  score: number;

  @ApiProperty({ required: false, example: 'Evoluiu na parte prática.' })
  @IsOptional()
  @IsString({ message: 'feedback deve ser uma string.' })
  feedback?: string;
}

export class CreateStudentGradesBatchDto {
  @ApiProperty({ type: [CreateStudentGradeDto] })
  @IsArray({ message: 'grades deve ser um array.' })
  @ArrayMinSize(1, { message: 'grades deve ter ao menos 1 item.' })
  @ValidateNested({ each: true })
  @Type(() => CreateStudentGradeDto)
  grades: CreateStudentGradeDto[];
}

export class StudentGradeResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'uuid' })
  classAssessmentId: string;

  @ApiProperty({ example: 'uuid' })
  enrollmentId: string;

  @ApiProperty({ example: 92 })
  score: number;

  @ApiProperty({ required: false, example: 'Ótima evolução.' })
  feedback?: string;

  @ApiProperty({ example: '2026-03-01T10:00:00.000Z' })
  createdAt: Date;

  static fromResult(item: CreateStudentGradeResult): StudentGradeResponseDto {
    return {
      id: item.id,
      classAssessmentId: item.classAssessmentId,
      enrollmentId: item.enrollmentId,
      score: item.score,
      feedback: item.feedback,
      createdAt: item.createdAt,
    };
  }
}
