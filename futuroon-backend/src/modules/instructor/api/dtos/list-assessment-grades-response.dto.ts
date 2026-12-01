import { ApiProperty } from '@nestjs/swagger';
import { InstructorAssessmentGradeListItem } from '../../core/ports/instructor-repository.port';

export class AssessmentGradeListItemResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'uuid' })
  classAssessmentId: string;

  @ApiProperty({ example: 'uuid' })
  enrollmentId: string;

  @ApiProperty({ example: 'uuid' })
  studentId: string;

  @ApiProperty({ example: 'Maria Oliveira' })
  studentName: string;

  @ApiProperty({ required: false, example: 'maria@email.com' })
  studentEmail?: string;

  @ApiProperty({ example: 92 })
  score: number;

  @ApiProperty({ required: false, example: 'Ótima evolução.' })
  feedback?: string;

  @ApiProperty({ example: '2026-03-01T10:00:00.000Z' })
  createdAt: Date;

  static fromResult(
    item: InstructorAssessmentGradeListItem,
  ): AssessmentGradeListItemResponseDto {
    return {
      id: item.id,
      classAssessmentId: item.classAssessmentId,
      enrollmentId: item.enrollmentId,
      studentId: item.studentId,
      studentName: item.studentName,
      studentEmail: item.studentEmail,
      score: item.score,
      feedback: item.feedback,
      createdAt: item.createdAt,
    };
  }
}
