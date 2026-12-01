import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { MonthlyClassReportResult } from '../../core/ports/metrics-reports-repository.port';

export class MonthlyClassReportQueryDto {
  @ApiProperty({ example: 2026 })
  @Transform(({ value }) => Number(value))
  @IsInt({ message: 'year deve ser número inteiro' })
  @Min(2000, { message: 'year deve ser >= 2000' })
  year: number;

  @ApiProperty({ example: 5 })
  @Transform(({ value }) => Number(value))
  @IsInt({ message: 'month deve ser número inteiro' })
  @Min(1, { message: 'month deve ser entre 1 e 12' })
  @Max(12, { message: 'month deve ser entre 1 e 12' })
  month: number;
}

class MonthlyClassReportClassDto {
  @ApiProperty({ example: '7d7c7dc8-3313-4120-bf53-1f63a97030ac' })
  id: string;

  @ApiProperty({ example: 'TURMA-2026-01' })
  code: string;

  @ApiProperty({ example: 'ATIVA' })
  status: string;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z' })
  startDate: Date;

  @ApiProperty({ example: '2026-07-01T00:00:00.000Z' })
  endDate: Date;

  @ApiProperty({ example: '19:00' })
  startTime: string;

  @ApiProperty({ example: '21:00' })
  endTime: string;
}

class MonthlyClassReportSyllabusDto {
  @ApiProperty({ example: '7d7c7dc8-3313-4120-bf53-1f63a97030ad' })
  id: string;

  @ApiProperty({ example: 'Formação Inicial' })
  title: string;

  @ApiProperty({ required: false, example: 'Ementa da turma' })
  description?: string | null;

  @ApiProperty({ example: 40 })
  totalHours: number;
}

class MonthlyClassReportLessonDto {
  @ApiProperty({ example: '7d7c7dc8-3313-4120-bf53-1f63a97030ae' })
  id: string;

  @ApiProperty({ example: 'Fundamentos' })
  title: string;

  @ApiProperty({ required: false, example: 'Introdução ao conteúdo' })
  description?: string | null;

  @ApiProperty({ example: 2 })
  duration: number;

  @ApiProperty({ example: 1 })
  order: number;

  @ApiProperty({ example: 'TEORICA' })
  type: string;
}

class MonthlyClassReportEnrollmentDto {
  @ApiProperty({ example: '7d7c7dc8-3313-4120-bf53-1f63a97030af' })
  studentId: string;

  @ApiProperty({ required: false, example: 'Ana Souza' })
  studentName?: string | null;

  @ApiProperty({ required: false, example: 'ana@email.com' })
  studentEmail?: string | null;

  @ApiProperty({ example: 'ATIVO' })
  status: string;
}

export class MonthlyClassReportResponseDto {
  @ApiProperty({ type: () => MonthlyClassReportClassDto })
  class: MonthlyClassReportClassDto;

  @ApiProperty({ type: () => MonthlyClassReportSyllabusDto })
  syllabus: MonthlyClassReportSyllabusDto;

  @ApiProperty({ type: [MonthlyClassReportLessonDto] })
  lessons: MonthlyClassReportLessonDto[];

  @ApiProperty({ type: [MonthlyClassReportEnrollmentDto] })
  enrollments: MonthlyClassReportEnrollmentDto[];

  static fromResult(
    result: MonthlyClassReportResult,
  ): MonthlyClassReportResponseDto {
    return {
      class: result.class,
      syllabus: result.syllabus,
      lessons: result.lessons,
      enrollments: result.enrollments,
    };
  }
}
