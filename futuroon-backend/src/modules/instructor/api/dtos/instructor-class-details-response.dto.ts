import { ApiProperty } from '@nestjs/swagger';
import {
  InstructorClassDetailsLesson,
  InstructorClassDetailsResult,
  InstructorClassDetailsStudent,
} from '../../core/ports/instructor-repository.port';

export class InstructorClassLessonProgressResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Introdução ao módulo' })
  title: string;

  @ApiProperty({ example: 1 })
  order: number;

  @ApiProperty({ example: true })
  isTaught: boolean;

  @ApiProperty({ example: 1 })
  taughtCount: number;

  static fromResult(
    item: InstructorClassDetailsLesson,
  ): InstructorClassLessonProgressResponseDto {
    return {
      id: item.id,
      title: item.title,
      order: item.order,
      isTaught: item.isTaught,
      taughtCount: item.taughtCount,
    };
  }
}

export class InstructorClassStudentResponseDto {
  @ApiProperty({ example: 'uuid' })
  enrollmentId: string;

  @ApiProperty({ example: 'uuid' })
  studentId: string;

  @ApiProperty({ example: 'Maria Oliveira' })
  studentName: string;

  @ApiProperty({ example: 'maria@email.com', required: false })
  studentEmail?: string;

  @ApiProperty({ example: 2 })
  absences: number;

  @ApiProperty({ example: 87.5 })
  averageGrade: number;

  static fromResult(
    item: InstructorClassDetailsStudent,
  ): InstructorClassStudentResponseDto {
    return {
      enrollmentId: item.enrollmentId,
      studentId: item.studentId,
      studentName: item.studentName,
      studentEmail: item.studentEmail,
      absences: item.absences,
      averageGrade: item.averageGrade ?? 0,
    };
  }
}

export class InstructorClassDetailsResponseDto {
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

  @ApiProperty({ example: 'uuid' })
  syllabusId: string;

  @ApiProperty({ example: 'Introdução ao Backend' })
  syllabusTitle: string;

  @ApiProperty({ example: 24 })
  totalLessons: number;

  @ApiProperty({ example: 8 })
  taughtLessons: number;

  @ApiProperty({ type: [InstructorClassLessonProgressResponseDto] })
  lessons: InstructorClassLessonProgressResponseDto[];

  @ApiProperty({ type: [InstructorClassStudentResponseDto] })
  students: InstructorClassStudentResponseDto[];

  static fromResult(
    item: InstructorClassDetailsResult,
  ): InstructorClassDetailsResponseDto {
    return {
      id: item.id,
      code: item.code,
      status: item.status,
      startDate: item.startDate,
      endDate: item.endDate,
      syllabusId: item.syllabusId,
      syllabusTitle: item.syllabusTitle,
      totalLessons: item.totalLessons,
      taughtLessons: item.taughtLessons,
      lessons: item.lessons.map((lesson) =>
        InstructorClassLessonProgressResponseDto.fromResult(lesson),
      ),
      students: item.students.map((student) =>
        InstructorClassStudentResponseDto.fromResult(student),
      ),
    };
  }
}
