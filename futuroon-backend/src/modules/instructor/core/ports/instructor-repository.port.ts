import { ClassStatus } from '@/modules/academic/core/domain/enums/class-status.enum';
import { AttendanceStatus } from '../domain/enums/attendance-status.enum';
import { PedagogicalNoteType } from '../domain/enums/pedagogical-note-type.enum';

export interface InstructorDashboardResult {
  activeClasses: number;
  totalStudents: number;
  journalsThisMonth: number;
  averageAttendance: number;
}

export interface InstructorClassJournalListItem {
  id: string;
  classId: string;
  classCode: string;
  lessonId: string;
  lessonTitle: string;
  instructorId: string;
  date: Date;
  type: string;
  summary: string;
  attendancesCount: number;
  createdAt: Date;
}

export interface InstructorClassAssessmentListItem {
  id: string;
  classId: string;
  title: string;
  type: string;
  date: Date;
  weight: number;
  description?: string;
  studentGradesCount: number;
  createdAt: Date;
}

export interface InstructorAssessmentGradeListItem {
  id: string;
  classAssessmentId: string;
  enrollmentId: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  score: number;
  feedback?: string;
  createdAt: Date;
}

export interface InstructorClassListItem {
  id: string;
  code: string;
  status: string;
  startDate: Date;
  endDate: Date;
  syllabusTitle: string;
  totalLessons: number;
  taughtLessons: number;
}

export interface InstructorClassDetailsLesson {
  id: string;
  title: string;
  order: number;
  isTaught: boolean;
  taughtCount: number;
}

export interface InstructorClassDetailsStudent {
  enrollmentId: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  absences: number;
  averageGrade?: number;
}

export interface InstructorClassDetailsResult {
  id: string;
  code: string;
  status: string;
  startDate: Date;
  endDate: Date;
  syllabusId: string;
  syllabusTitle: string;
  totalLessons: number;
  taughtLessons: number;
  lessons: InstructorClassDetailsLesson[];
  students: InstructorClassDetailsStudent[];
}

export interface CreateAttendanceInput {
  enrollmentId: string;
  status: AttendanceStatus;
  justification?: string;
}

export interface CreateClassJournalInput {
  classId: string;
  lessonId: string;
  instructorId: string;
  date: Date;
  type: string;
  content: string;
  summary: string;
  observations?: string;
  attendances: CreateAttendanceInput[];
}

export interface CreateClassJournalResult {
  id: string;
  classId: string;
  lessonId: string;
  instructorId: string;
  date: Date;
  type: string;
  content: string;
  summary: string;
  observations?: string;
  attendancesCount: number;
  createdAt: Date;
}

export interface InstructorClassJournalAttendanceItem {
  attendanceId: string;
  enrollmentId: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  status: string;
  justification?: string;
}

export interface InstructorClassJournalDetailsResult {
  id: string;
  classId: string;
  classCode: string;
  lessonId: string;
  lessonTitle: string;
  instructorId: string;
  date: Date;
  type: string;
  content: string;
  summary: string;
  observations?: string;
  attendancesCount: number;
  createdAt: Date;
  updatedAt: Date;
  attendances: InstructorClassJournalAttendanceItem[];
}

export interface CreateClassAssessmentInput {
  classId: string;
  title: string;
  type: string;
  date: Date;
  weight: number;
  description?: string;
}

export interface CreateClassAssessmentResult {
  id: string;
  classId: string;
  title: string;
  type: string;
  date: Date;
  weight: number;
  description?: string;
  createdAt: Date;
}

export interface StudentAttendanceHistoryItem {
  attendanceId: string;
  classId: string;
  classCode: string;
  classJournalId: string;
  lessonId: string;
  lessonTitle: string;
  date: Date;
  status: string;
  justification?: string;
}

export interface StudentAcademicProfileClassGroup {
  classId: string;
  classCode: string;
  classStatus: string;
  attendances: StudentAttendanceHistoryItem[];
}

export interface StudentPedagogicalNoteItem {
  id: string;
  type: string;
  title: string;
  observation: string;
  classId?: string;
  classCode?: string;
  authorId: string;
  authorName?: string;
  createdAt: Date;
}

export interface StudentEmergencyContactItem {
  id: bigint;
  name: string;
  relationship?: string;
  phone?: string;
  type?: string;
}

export interface StudentAcademicGradeHistoryItem {
  studentGradeId: string;
  classId: string;
  classCode: string;
  classAssessmentId: string;
  assessmentTitle: string;
  assessmentType: string;
  assessmentDate: Date;
  weight: number;
  score: number;
  feedback?: string;
}

export interface StudentAcademicProfilePersonalInformation {
  cpf?: string;
  birthDate?: Date;
  gender?: string;
  ethnicity?: string;
  address?: {
    zipCode: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
  };
}

export interface StudentAcademicProfileResult {
  studentId: string;
  studentName: string;
  enrolledAt?: Date;
  email?: string;
  phone?: string;
  allergies?: string;
  contacts: StudentEmergencyContactItem[];
  classes: StudentAcademicProfileClassGroup[];
  grades: StudentAcademicGradeHistoryItem[];
  notes: StudentPedagogicalNoteItem[];
  personalInformation?: StudentAcademicProfilePersonalInformation;
}

export interface CreatePedagogicalNoteInput {
  studentId: string;
  authorId: string;
  classId?: string;
  type: PedagogicalNoteType;
  title: string;
  observation: string;
}

export interface CreatePedagogicalNoteResult {
  id: string;
  studentId: string;
  authorId: string;
  classId?: string;
  type: string;
  title: string;
  observation: string;
  createdAt: Date;
}

export interface CreateStudentGradeInput {
  enrollmentId: string;
  score: number;
  feedback?: string;
}

export interface CreateStudentGradeResult {
  id: string;
  classAssessmentId: string;
  enrollmentId: string;
  score: number;
  feedback?: string;
  createdAt: Date;
}

export interface AssessmentOwnershipResult {
  id: string;
  classId: string;
}

export abstract class IInstructorRepository {
  abstract getDashboard(
    instructorId?: string,
  ): Promise<InstructorDashboardResult>;
  abstract listClasses(
    instructorId: string | undefined,
    status?: ClassStatus,
  ): Promise<InstructorClassListItem[]>;
  abstract getClassDetails(
    classId: string,
    instructorId: string | undefined,
  ): Promise<InstructorClassDetailsResult | null>;
  abstract listClassJournals(
    classId: string,
    instructorId: string | undefined,
  ): Promise<InstructorClassJournalListItem[]>;
  abstract listClassAssessments(
    classId: string,
    instructorId: string | undefined,
  ): Promise<InstructorClassAssessmentListItem[]>;
  abstract createClassJournal(
    input: CreateClassJournalInput,
  ): Promise<CreateClassJournalResult>;
  abstract getClassJournal(
    journalId: string,
    instructorId?: string,
  ): Promise<InstructorClassJournalDetailsResult | null>;
  abstract createClassAssessment(
    input: CreateClassAssessmentInput,
  ): Promise<CreateClassAssessmentResult>;
  abstract listAssessmentGrades(
    assessmentId: string,
    instructorId: string | undefined,
  ): Promise<InstructorAssessmentGradeListItem[]>;
  abstract getStudentAcademicProfile(
    studentId: string,
  ): Promise<StudentAcademicProfileResult | null>;
  abstract createPedagogicalNote(
    input: CreatePedagogicalNoteInput,
  ): Promise<CreatePedagogicalNoteResult>;
  abstract findAssessmentOwnership(
    assessmentId: string,
  ): Promise<AssessmentOwnershipResult | null>;
  abstract createStudentGrades(
    assessmentId: string,
    grades: CreateStudentGradeInput[],
  ): Promise<CreateStudentGradeResult[]>;
}
