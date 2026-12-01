import { ApiProperty } from '@nestjs/swagger';
import { AdminImpactDashboardResult } from '../../core/ports/admin-impact-repository.port';

class ClassDistributionDto {
  @ApiProperty({ example: 5 })
  planned: number;

  @ApiProperty({ example: 3 })
  inProgress: number;

  @ApiProperty({ example: 2 })
  finished: number;
}

class TeamDistributionDto {
  @ApiProperty({ example: 2 })
  coordinators: number;

  @ApiProperty({ example: 8 })
  instructors: number;
}

class RetentionDropoutItemDto {
  @ApiProperty({ example: '2026-03' })
  month: string;

  @ApiProperty({ example: 120 })
  activeEnrollments: number;

  @ApiProperty({ example: 16 })
  completedStudents: number;

  @ApiProperty({ example: 7 })
  dropoutStudents: number;
}

export class ImpactDashboardResponseDto {
  @ApiProperty({ example: 182 })
  totalStudents: number;

  @ApiProperty({ example: 35.5 })
  completionRate: number;

  @ApiProperty({ example: 14.2 })
  dropoutRate: number;

  @ApiProperty({ example: 740 })
  totalHoursTaught: number;

  @ApiProperty({ type: () => ClassDistributionDto })
  classDistribution: ClassDistributionDto;

  @ApiProperty({ type: () => TeamDistributionDto })
  team: TeamDistributionDto;

  @ApiProperty({ type: [RetentionDropoutItemDto] })
  retentionVsDropout: RetentionDropoutItemDto[];

  static fromResult(
    result: AdminImpactDashboardResult,
  ): ImpactDashboardResponseDto {
    return {
      totalStudents: result.totalStudents,
      completionRate: result.completionRate,
      dropoutRate: result.dropoutRate,
      totalHoursTaught: result.totalHoursTaught,
      classDistribution: result.classDistribution,
      team: result.team,
      retentionVsDropout: result.retentionVsDropout,
    };
  }
}
