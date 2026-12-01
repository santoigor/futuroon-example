import { ApiProperty } from '@nestjs/swagger';
import {
  StudentAcademicProfileClassGroup,
  StudentAcademicProfilePersonalInformation,
  StudentAcademicProfileResult,
  StudentAcademicGradeHistoryItem,
  StudentAttendanceHistoryItem,
  StudentEmergencyContactItem,
  StudentPedagogicalNoteItem,
} from '../../core/ports/instructor-repository.port';

export class StudentAttendanceHistoryItemResponseDto {
  @ApiProperty({ example: 'uuid' })
  attendanceId: string;

  @ApiProperty({ example: 'uuid' })
  classId: string;

  @ApiProperty({ example: 'WEB-2026-01' })
  classCode: string;

  @ApiProperty({ example: 'uuid' })
  classJournalId: string;

  @ApiProperty({ example: 'uuid' })
  lessonId: string;

  @ApiProperty({ example: 'Aula 1' })
  lessonTitle: string;

  @ApiProperty({ example: '2026-02-28T00:00:00.000Z' })
  date: Date;

  @ApiProperty({ example: 'PRESENTE' })
  status: string;

  @ApiProperty({ required: false, example: 'Atestado médico' })
  justification?: string;

  static fromResult(
    item: StudentAttendanceHistoryItem,
  ): StudentAttendanceHistoryItemResponseDto {
    return {
      attendanceId: item.attendanceId,
      classId: item.classId,
      classCode: item.classCode,
      classJournalId: item.classJournalId,
      lessonId: item.lessonId,
      lessonTitle: item.lessonTitle,
      date: item.date,
      status: item.status,
      justification: item.justification,
    };
  }
}

export class StudentAcademicProfileClassGroupResponseDto {
  @ApiProperty({ example: 'uuid' })
  classId: string;

  @ApiProperty({ example: 'WEB-2026-01' })
  classCode: string;

  @ApiProperty({ example: 'EM_ANDAMENTO' })
  classStatus: string;

  @ApiProperty({ type: [StudentAttendanceHistoryItemResponseDto] })
  attendances: StudentAttendanceHistoryItemResponseDto[];

  static fromResult(
    item: StudentAcademicProfileClassGroup,
  ): StudentAcademicProfileClassGroupResponseDto {
    return {
      classId: item.classId,
      classCode: item.classCode,
      classStatus: item.classStatus,
      attendances: item.attendances.map((attendance) =>
        StudentAttendanceHistoryItemResponseDto.fromResult(attendance),
      ),
    };
  }
}

export class StudentPedagogicalNoteResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'GERAL' })
  type: string;

  @ApiProperty({ example: 'Participação' })
  title: string;

  @ApiProperty({ example: 'Aluno com boa participação em sala.' })
  observation: string;

  @ApiProperty({ required: false, example: 'uuid' })
  classId?: string;

  @ApiProperty({ required: false, example: 'WEB-2026-01' })
  classCode?: string;

  @ApiProperty({ example: 'uuid' })
  authorId: string;

  @ApiProperty({ required: false, example: 'João Instrutor' })
  authorName?: string;

  @ApiProperty({ example: '2026-02-28T10:00:00.000Z' })
  createdAt: Date;

  static fromResult(
    item: StudentPedagogicalNoteItem,
  ): StudentPedagogicalNoteResponseDto {
    return {
      id: item.id,
      type: item.type,
      title: item.title,
      observation: item.observation,
      classId: item.classId,
      classCode: item.classCode,
      authorId: item.authorId,
      authorName: item.authorName,
      createdAt: item.createdAt,
    };
  }
}

export class StudentEmergencyContactResponseDto {
  @ApiProperty({ example: '10' })
  id: string;

  @ApiProperty({ example: 'Maria da Silva' })
  name: string;

  @ApiProperty({ required: false, example: 'Mãe' })
  relationship?: string;

  @ApiProperty({ required: false, example: '(21) 98888-9999' })
  phone?: string;

  @ApiProperty({ required: false, example: 'EMERGENCY' })
  type?: string;

  static fromResult(
    item: StudentEmergencyContactItem,
  ): StudentEmergencyContactResponseDto {
    return {
      id: item.id.toString(),
      name: item.name,
      relationship: item.relationship,
      phone: item.phone,
      type: item.type,
    };
  }
}

export class StudentAcademicGradeHistoryItemResponseDto {
  @ApiProperty({ example: 'uuid' })
  studentGradeId: string;

  @ApiProperty({ example: 'uuid' })
  classId: string;

  @ApiProperty({ example: 'WEB-2026-01' })
  classCode: string;

  @ApiProperty({ example: 'uuid' })
  classAssessmentId: string;

  @ApiProperty({ example: 'Prova 1' })
  assessmentTitle: string;

  @ApiProperty({ example: 'PROVA' })
  assessmentType: string;

  @ApiProperty({ example: '2026-03-01T10:00:00.000Z' })
  assessmentDate: Date;

  @ApiProperty({ example: 25 })
  weight: number;

  @ApiProperty({ example: 84.5 })
  score: number;

  @ApiProperty({ required: false, example: 'Melhorar participação oral.' })
  feedback?: string;

  static fromResult(
    item: StudentAcademicGradeHistoryItem,
  ): StudentAcademicGradeHistoryItemResponseDto {
    return {
      studentGradeId: item.studentGradeId,
      classId: item.classId,
      classCode: item.classCode,
      classAssessmentId: item.classAssessmentId,
      assessmentTitle: item.assessmentTitle,
      assessmentType: item.assessmentType,
      assessmentDate: item.assessmentDate,
      weight: item.weight,
      score: item.score,
      feedback: item.feedback,
    };
  }
}

export class StudentPersonalInformationResponseDto {
  @ApiProperty({ required: false, example: '123.456.789-00' })
  cpf?: string;

  @ApiProperty({ required: false, example: '2010-01-01T00:00:00.000Z' })
  birthDate?: Date;

  @ApiProperty({ required: false, example: 'Mulher cis' })
  gender?: string;

  @ApiProperty({ required: false, example: 'Parda' })
  ethnicity?: string;

  @ApiProperty({ required: false, example: '24000000' })
  zipCode?: string;

  @ApiProperty({ required: false, example: 'Rua A' })
  street?: string;

  @ApiProperty({ required: false, example: '10' })
  number?: string;

  @ApiProperty({ required: false, example: 'Casa' })
  complement?: string;

  @ApiProperty({ required: false, example: 'Centro' })
  neighborhood?: string;

  @ApiProperty({ required: false, example: 'Niterói' })
  city?: string;

  @ApiProperty({ required: false, example: 'RJ' })
  state?: string;

  static fromResult(
    item?: StudentAcademicProfilePersonalInformation,
  ): StudentPersonalInformationResponseDto | undefined {
    if (!item) {
      return undefined;
    }

    return {
      cpf: item.cpf,
      birthDate: item.birthDate,
      gender: item.gender,
      ethnicity: item.ethnicity,
      zipCode: item.address?.zipCode,
      street: item.address?.street,
      number: item.address?.number,
      complement: item.address?.complement,
      neighborhood: item.address?.neighborhood,
      city: item.address?.city,
      state: item.address?.state,
    };
  }
}

export class StudentInstructorResponseDto {
  @ApiProperty({ example: 'uuid' })
  studentId: string;

  @ApiProperty({ example: 'Maria Oliveira' })
  studentName: string;

  @ApiProperty({ required: false, example: '2026-02-26T16:40:00.000Z' })
  enrolledAt?: Date;

  @ApiProperty({ required: false, example: 'maria@email.com' })
  email?: string;

  @ApiProperty({ required: false, example: '(21) 98888-7777' })
  phone?: string;

  @ApiProperty({ required: false, example: 'Alergia a amendoim' })
  allergies?: string;

  @ApiProperty({ type: [StudentEmergencyContactResponseDto] })
  contacts: StudentEmergencyContactResponseDto[];

  @ApiProperty({ type: [StudentAcademicProfileClassGroupResponseDto] })
  classes: StudentAcademicProfileClassGroupResponseDto[];

  @ApiProperty({ type: [StudentAcademicGradeHistoryItemResponseDto] })
  grades: StudentAcademicGradeHistoryItemResponseDto[];

  @ApiProperty({ type: [StudentPedagogicalNoteResponseDto] })
  notes: StudentPedagogicalNoteResponseDto[];

  static fromResult(
    item: StudentAcademicProfileResult,
  ): StudentInstructorResponseDto {
    return {
      studentId: item.studentId,
      studentName: item.studentName,
      enrolledAt: item.enrolledAt,
      email: item.email,
      phone: item.phone,
      allergies: item.allergies,
      contacts: (item.contacts ?? []).map((contact) =>
        StudentEmergencyContactResponseDto.fromResult(contact),
      ),
      classes: item.classes.map((group) =>
        StudentAcademicProfileClassGroupResponseDto.fromResult(group),
      ),
      grades: (item.grades ?? []).map((grade) =>
        StudentAcademicGradeHistoryItemResponseDto.fromResult(grade),
      ),
      notes: item.notes.map((note) =>
        StudentPedagogicalNoteResponseDto.fromResult(note),
      ),
    };
  }
}

export class StudentCoordinatorResponseDto extends StudentInstructorResponseDto {
  @ApiProperty({ required: false, type: StudentPersonalInformationResponseDto })
  personalInformation?: StudentPersonalInformationResponseDto;

  static fromResult(
    item: StudentAcademicProfileResult,
  ): StudentCoordinatorResponseDto {
    return {
      ...StudentInstructorResponseDto.fromResult(item),
      personalInformation: StudentPersonalInformationResponseDto.fromResult(
        item.personalInformation,
      ),
    };
  }
}

export type StudentAcademicProfileResponseDto =
  | StudentInstructorResponseDto
  | StudentCoordinatorResponseDto;
