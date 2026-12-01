import { ApiProperty } from '@nestjs/swagger';
import { DashboardMetricsResult } from '../../core/ports/metrics-reports-repository.port';

class DashboardClassesMetricsDto {
  @ApiProperty({ example: 12 })
  total: number;

  @ApiProperty({ example: 8 })
  active: number;

  @ApiProperty({ example: 4 })
  planned: number;
}

class DashboardStudentsMetricsDto {
  @ApiProperty({ example: 200 })
  total: number;

  @ApiProperty({ example: 120 })
  active: number;

  @ApiProperty({ example: 20 })
  dropout: number;
}

export class DashboardMetricsResponseDto {
  @ApiProperty({ type: () => DashboardClassesMetricsDto })
  classes: DashboardClassesMetricsDto;

  @ApiProperty({ type: () => DashboardStudentsMetricsDto })
  students: DashboardStudentsMetricsDto;

  @ApiProperty({ example: 18 })
  instructors: number;

  @ApiProperty({ example: 37 })
  interestedStudents: number;

  static fromResult(
    result: DashboardMetricsResult,
  ): DashboardMetricsResponseDto {
    return {
      classes: result.classes,
      students: result.students,
      instructors: result.instructors,
      interestedStudents: result.interestedStudents,
    };
  }
}
