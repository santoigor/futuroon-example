import { ApiProperty } from '@nestjs/swagger';
import { InstructorClassAssessmentListItem } from '../../core/ports/instructor-repository.port';

export class ClassAssessmentListItemResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'uuid' })
  classId: string;

  @ApiProperty({ example: 'Prova 1' })
  title: string;

  @ApiProperty({ example: 'PROVA' })
  type: string;

  @ApiProperty({ example: '2026-02-28T00:00:00.000Z' })
  date: Date;

  @ApiProperty({ example: 30 })
  weight: number;

  @ApiProperty({ required: false, example: 'Avaliação da unidade 1' })
  description?: string;

  @ApiProperty({ example: 28 })
  studentGradesCount: number;

  @ApiProperty({ example: '2026-02-28T10:00:00.000Z' })
  createdAt: Date;

  static fromResult(
    item: InstructorClassAssessmentListItem,
  ): ClassAssessmentListItemResponseDto {
    return {
      id: item.id,
      classId: item.classId,
      title: item.title,
      type: item.type,
      date: item.date,
      weight: item.weight,
      description: item.description,
      studentGradesCount: item.studentGradesCount,
      createdAt: item.createdAt,
    };
  }
}
