import { Syllabus } from '../domain/syllabus.entity';
import { LessonType } from '../domain/enums/lesson-type.enum';

export interface SyllabusLookup {
  id: string;
  title: string;
  course: {
    id: number;
    name: string;
  };
}

export interface CreateSyllabusLessonInput {
  title: string;
  description?: string;
  duration: number;
  order: number;
  type: LessonType;
}

export interface UpdateSyllabusLessonInput {
  title: string;
  description?: string;
  duration: number;
  order: number;
  type: LessonType;
}

export interface CreateSyllabusInput {
  title: string;
  description?: string;
  totalHours: number;
  objectives: string[];
  courseId: number | bigint;
  lessons?: CreateSyllabusLessonInput[];
}

export interface UpdateSyllabusInput {
  title?: string;
  description?: string;
  totalHours?: number;
  objectives?: string[];
  courseId?: number | bigint;
  lessons?: UpdateSyllabusLessonInput[];
}

export interface FindSyllabusesOptions {
  page: number;
  pageSize: number;
  title?: string;
  courseId?: number | bigint;
  sortOrder?: 'asc' | 'desc';
}

export interface FindSyllabusesResult {
  data: Syllabus[];
  total: number;
}

export abstract class ISyllabusRepository {
  abstract findAll(
    options: FindSyllabusesOptions,
  ): Promise<FindSyllabusesResult>;
  abstract findAllLookup(): Promise<SyllabusLookup[]>;
  abstract findById(id: string): Promise<Syllabus | null>;
  abstract findByIdWithRelations(id: string): Promise<Syllabus | null>;
  abstract create(input: CreateSyllabusInput): Promise<Syllabus>;
  abstract update(id: string, input: UpdateSyllabusInput): Promise<Syllabus>;
  abstract delete(id: string): Promise<void>;
}
