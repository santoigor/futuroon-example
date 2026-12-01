import { ApiProperty } from '@nestjs/swagger';
import {
  InstructorClassJournalAttendanceItem,
  InstructorClassJournalDetailsResult,
} from '../../core/ports/instructor-repository.port';

export class InstructorClassJournalAttendanceResponseDto {
  @ApiProperty({ example: 'uuid' })
  attendanceId: string;

  @ApiProperty({ example: 'uuid' })
  enrollmentId: string;

  @ApiProperty({ example: 'uuid' })
  studentId: string;

  @ApiProperty({ example: 'Maria Oliveira' })
  studentName: string;

  @ApiProperty({ example: 'maria@email.com', required: false })
  studentEmail?: string;

  @ApiProperty({ example: 'PRESENTE' })
  status: string;

  @ApiProperty({ required: false, example: 'Atestado médico' })
  justification?: string;

  static fromResult(
    item: InstructorClassJournalAttendanceItem,
  ): InstructorClassJournalAttendanceResponseDto {
    return {
      attendanceId: item.attendanceId,
      enrollmentId: item.enrollmentId,
      studentId: item.studentId,
      studentName: item.studentName,
      studentEmail: item.studentEmail,
      status: item.status,
      justification: item.justification,
    };
  }
}

export class InstructorClassJournalDetailsResponseDto {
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

  @ApiProperty({ example: 'Conteúdo detalhado da aula' })
  content: string;

  @ApiProperty({ example: 'Resumo da aula' })
  summary: string;

  @ApiProperty({ required: false, example: 'Observações opcionais' })
  observations?: string;

  @ApiProperty({ example: 20 })
  attendancesCount: number;

  @ApiProperty({ example: '2026-02-28T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-02-28T10:15:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ type: [InstructorClassJournalAttendanceResponseDto] })
  attendances: InstructorClassJournalAttendanceResponseDto[];

  static fromResult(
    item: InstructorClassJournalDetailsResult,
  ): InstructorClassJournalDetailsResponseDto {
    return {
      id: item.id,
      classId: item.classId,
      classCode: item.classCode,
      lessonId: item.lessonId,
      lessonTitle: item.lessonTitle,
      instructorId: item.instructorId,
      date: item.date,
      type: item.type,
      content: item.content,
      summary: item.summary,
      observations: item.observations,
      attendancesCount: item.attendancesCount,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      attendances: item.attendances.map((attendance) =>
        InstructorClassJournalAttendanceResponseDto.fromResult(attendance),
      ),
    };
  }
}
