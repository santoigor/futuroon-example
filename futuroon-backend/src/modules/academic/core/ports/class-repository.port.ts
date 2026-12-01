import { Class, ClassLookup } from '../domain/class.entity';
import { ClassStatus } from '../domain/enums/class-status.enum';

export type ClassSortOrder = 'asc' | 'desc';

export interface FindClassesOptions {
  page: number;
  pageSize: number;
  status?: ClassStatus;
  courseId?: number | bigint;
  date?: Date;
  sortOrder?: ClassSortOrder;
}

export interface ClassListData {
  class: Class;
  instructorName?: string;
  syllabusName?: string;
  courseName?: string;
  courseTagName?: string;
}

export interface FindClassesResult {
  data: ClassListData[];
  total: number;
}

export interface ClassLiteItem {
  id: string;
  name: string;
  course: string;
}

export interface ClassInstructorData {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
}

export interface ClassDashboardData {
  class: Class;
  instructorName?: string;
  instructor?: ClassInstructorData;
  syllabusName?: string;
}

export interface CreateClassInput {
  code: string;
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime: string;
  daysOfWeek: number[];
  room?: string;
  capacity: number;
  status: ClassStatus;
  instructorId: string;
  syllabusId: string;
}

export interface UpdateClassInput {
  code?: string;
  startDate?: Date;
  endDate?: Date;
  startTime?: string;
  endTime?: string;
  daysOfWeek?: number[];
  room?: string;
  capacity?: number;
  status?: ClassStatus;
  instructorId?: string;
  syllabusId?: string;
}

export interface ClassDeletionImpact {
  enrollments: number;
  journals: number;
  attendances: number;
  assessments: number;
  grades: number;
  pedagogicalNotes: number;
}

export abstract class IClassRepository {
  abstract findAll(options: FindClassesOptions): Promise<FindClassesResult>;
  abstract findAllLookup(): Promise<ClassLookup[]>;
  abstract findById(id: string): Promise<Class | null>;
  abstract findDashboardById(id: string): Promise<ClassDashboardData | null>;
  abstract create(input: CreateClassInput): Promise<Class>;
  abstract update(id: string, input: UpdateClassInput): Promise<Class>;
  abstract updateStatus(id: string, status: ClassStatus): Promise<Class>;
  abstract findLite(): Promise<ClassLiteItem[]>;
  abstract getDeletionImpact(id: string): Promise<ClassDeletionImpact>;
  abstract delete(id: string): Promise<void>;
}
