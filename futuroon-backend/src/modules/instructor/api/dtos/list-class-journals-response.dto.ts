import { ApiProperty } from '@nestjs/swagger';
import { InstructorClassJournalListItem } from '../../core/ports/instructor-repository.port';

export class InstructorClassJournalListItemResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'uuid' })
  classId: string;

  @ApiProperty({ example: 'WEB-2026-01' })
  classCode: string;

  @ApiProperty({ example: 'uuid' })
  lessonId: string;

  @ApiProperty({ example: 'Introdução ao módulo' })
  lessonTitle: string;

  @ApiProperty({ example: 'uuid' })
  instructorId: string;

  @ApiProperty({ example: '2026-02-28T00:00:00.000Z' })
  date: Date;

  @ApiProperty({ example: 'TEORICA' })
  type: string;

  @ApiProperty({ example: 'Resumo da aula' })
  summary: string;

  @ApiProperty({ example: 20 })
  attendancesCount: number;

  @ApiProperty({ example: '2026-02-28T10:00:00.000Z' })
  createdAt: Date;

  static fromResult(
    item: InstructorClassJournalListItem,
  ): InstructorClassJournalListItemResponseDto {
    return {
      id: item.id,
      classId: item.classId,
      classCode: item.classCode,
      lessonId: item.lessonId,
      lessonTitle: item.lessonTitle,
      instructorId: item.instructorId,
      date: item.date,
      type: item.type,
      summary: item.summary,
      attendancesCount: item.attendancesCount,
      createdAt: item.createdAt,
    };
  }
}
