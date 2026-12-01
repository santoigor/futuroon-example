import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsDateString, IsOptional, Matches } from 'class-validator';
import { InvestorReportResult } from '../../core/ports/admin-impact-repository.port';

class ProjectMetricsDto {
  @ApiProperty({ example: 182 })
  totalStudents: number;

  @ApiProperty({ example: 35.5 })
  completionRate: number;

  @ApiProperty({ example: 14.2 })
  dropoutRate: number;

  @ApiProperty({ example: 740 })
  totalHoursTaught: number;
}

class StudentClassDistributionDto {
  @ApiProperty({ example: 4 })
  planned: number;

  @ApiProperty({ example: 3 })
  inProgress: number;

  @ApiProperty({ example: 2 })
  finished: number;
}

class StudentRetentionItemDto {
  @ApiProperty({ example: '2026-03' })
  month: string;

  @ApiProperty({ example: 100 })
  activeEnrollments: number;

  @ApiProperty({ example: 14 })
  completedStudents: number;

  @ApiProperty({ example: 6 })
  dropoutStudents: number;
}

class StudentMetricsDto {
  @ApiProperty({ type: () => StudentClassDistributionDto })
  classDistribution: StudentClassDistributionDto;

  @ApiProperty({ type: [StudentRetentionItemDto] })
  retentionVsDropout: StudentRetentionItemDto[];
}

class InstructorTeamDto {
  @ApiProperty({ example: 2 })
  coordinators: number;

  @ApiProperty({ example: 8 })
  instructors: number;
}

class InstructorPerformanceDto {
  @ApiProperty({ type: () => InstructorTeamDto })
  team: InstructorTeamDto;
}

export class ReportConfigDto {
  @ApiPropertyOptional({
    description: 'ID do módulo para filtro opcional',
    example: '1',
  })
  @IsOptional()
  @Matches(/^\d+$/, {
    message: 'courseId deve conter apenas números.',
  })
  courseId?: string;

  @ApiPropertyOptional({
    description: 'Data inicial em formato ISO-8601',
    example: '2026-01-01T00:00:00.000Z',
  })
  @Transform(({ value }: { value: unknown }) =>
    value === '' || value === undefined || value === null
      ? undefined
      : typeof value === 'string'
        ? value
        : undefined,
  )
  @IsOptional()
  @IsDateString({}, { message: 'startDate deve ser uma data ISO válida.' })
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Data final em formato ISO-8601',
    example: '2026-12-31T23:59:59.999Z',
  })
  @Transform(({ value }: { value: unknown }) =>
    value === '' || value === undefined || value === null
      ? undefined
      : typeof value === 'string'
        ? value
        : undefined,
  )
  @IsOptional()
  @IsDateString({}, { message: 'endDate deve ser uma data ISO válida.' })
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Inclui métricas gerais do projeto',
    example: true,
    default: false,
  })
  @Transform(({ value }) => value === true || value === 'true')
  @IsOptional()
  @IsBoolean({ message: 'includeProjectMetrics deve ser booleano.' })
  includeProjectMetrics?: boolean;

  @ApiPropertyOptional({
    description: 'Inclui métricas dos alunos',
    example: true,
    default: false,
  })
  @Transform(({ value }) => value === true || value === 'true')
  @IsOptional()
  @IsBoolean({ message: 'includeStudentMetrics deve ser booleano.' })
  includeStudentMetrics?: boolean;

  @ApiPropertyOptional({
    description: 'Inclui performance de instrutores/equipe',
    example: true,
    default: false,
  })
  @Transform(({ value }) => value === true || value === 'true')
  @IsOptional()
  @IsBoolean({ message: 'includeInstructorPerformance deve ser booleano.' })
  includeInstructorPerformance?: boolean;
}

export class InvestorReportResponseDto {
  @ApiPropertyOptional({ type: () => ProjectMetricsDto })
  projectMetrics?: ProjectMetricsDto;

  @ApiPropertyOptional({ type: () => StudentMetricsDto })
  studentMetrics?: StudentMetricsDto;

  @ApiPropertyOptional({ type: () => InstructorPerformanceDto })
  instructorPerformance?: InstructorPerformanceDto;

  static fromResult(result: InvestorReportResult): InvestorReportResponseDto {
    return {
      projectMetrics: result.projectMetrics,
      studentMetrics: result.studentMetrics,
      instructorPerformance: result.instructorPerformance,
    };
  }
}
