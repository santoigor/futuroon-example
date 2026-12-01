import { ApiProperty } from '@nestjs/swagger';
import { InstructorClassListItem } from '../../core/ports/instructor-repository.port';

export class InstructorClassListItemResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'WEB-2026-01' })
  code: string;

  @ApiProperty({ example: 'EM_ANDAMENTO' })
  status: string;

  @ApiProperty({ example: '2026-02-01T00:00:00.000Z' })
  startDate: Date;

  @ApiProperty({ example: '2026-05-31T00:00:00.000Z' })
  endDate: Date;

  @ApiProperty({ example: 'Introdução ao Backend' })
  syllabusTitle: string;

  @ApiProperty({ example: 24 })
  totalLessons: number;

  @ApiProperty({ example: 8 })
  taughtLessons: number;

  @ApiProperty({ example: 33.33 })
  progressPercentage: number;

  static fromResult(
    item: InstructorClassListItem,
  ): InstructorClassListItemResponseDto {
    return {
      id: item.id,
      code: item.code,
      status: item.status,
      startDate: item.startDate,
      endDate: item.endDate,
      syllabusTitle: item.syllabusTitle,
      totalLessons: item.totalLessons,
      taughtLessons: item.taughtLessons,
      progressPercentage:
        item.totalLessons === 0
          ? 0
          : Number(((item.taughtLessons / item.totalLessons) * 100).toFixed(2)),
    };
  }
}
