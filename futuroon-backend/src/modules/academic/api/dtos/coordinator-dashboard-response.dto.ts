import { ApiProperty } from '@nestjs/swagger';
import { DashboardMetricsResult } from '../../core/ports/metrics-reports-repository.port';
import { RecentClassItem } from '../../core/ports/metrics-reports-repository.port';
import { ClassLiteItem } from '../../core/ports/class-repository.port';

class CoordinatorRecentClassDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'WEB-2026-01' })
  code: string;

  @ApiProperty({ example: '2026-02-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: 'EM_ANDAMENTO' })
  status: string;

  @ApiProperty({ example: 'Introdução ao Backend' })
  syllabusTitle: string;

  static fromResult(item: RecentClassItem): CoordinatorRecentClassDto {
    return {
      id: item.id,
      code: item.code,
      createdAt: item.createdAt,
      status: item.status,
      syllabusTitle: item.syllabus.title,
    };
  }
}

export class CoordinatorDashboardResponseDto {
  @ApiProperty({ example: 120 })
  totalStudents: number;

  @ApiProperty({ example: 35 })
  activeClasses: number;

  @ApiProperty({ example: 8 })
  activeStudents: number;

  @ApiProperty({ example: 2 })
  dropoutStudents: number;

  @ApiProperty({ example: 14 })
  instructors: number;

  @ApiProperty({ example: 20 })
  interestedStudents: number;

  @ApiProperty({ type: [CoordinatorRecentClassDto] })
  recentClasses: CoordinatorRecentClassDto[];

  static create(
    metrics: DashboardMetricsResult,
    recentClasses: RecentClassItem[],
  ): CoordinatorDashboardResponseDto {
    return {
      totalStudents: metrics.students.total,
      activeClasses: metrics.classes.active,
      activeStudents: metrics.students.active,
      dropoutStudents: metrics.students.dropout,
      instructors: metrics.instructors,
      interestedStudents: metrics.interestedStudents,
      recentClasses: recentClasses.map((item) =>
        CoordinatorRecentClassDto.fromResult(item),
      ),
    };
  }
}

export class CoordinatorClassLiteResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'WEB-2026-01' })
  name: string;

  @ApiProperty({ example: 'Desenvolvimento Web' })
  course: string;

  static fromResult(item: ClassLiteItem): CoordinatorClassLiteResponseDto {
    return {
      id: item.id,
      name: item.name,
      course: item.course,
    };
  }
}
