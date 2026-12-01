import { Enrollment } from '../domain/enrollment.entity';
import { ClassStatus } from '../domain/enums/class-status.enum';

export interface EnrollStudentInput {
  studentId: string;
  classId: string;
}

export interface ListClassStudentsResult {
  students: Array<{
    id: string;
    name?: string;
    socialName?: string;
    email?: string;
    phone?: string;
    status?: string;
  }>;
}

export interface ClassCapacityStatus {
  capacity: number;
  status: ClassStatus;
}

export abstract class IEnrollmentRepository {
  abstract enroll(input: EnrollStudentInput): Promise<Enrollment>;
  abstract findByStudentAndClass(
    studentId: string,
    classId: string,
  ): Promise<Enrollment | null>;
  abstract countByClass(classId: string): Promise<number>;
  abstract getClassCapacityStatus(
    classId: string,
  ): Promise<ClassCapacityStatus | null>;
  abstract listStudentsByClass(
    classId: string,
  ): Promise<ListClassStudentsResult>;
  abstract deleteByStudentAndClass(
    studentId: string,
    classId: string,
  ): Promise<void>;
  abstract deleteAllByClass(classId: string): Promise<number>;
}
