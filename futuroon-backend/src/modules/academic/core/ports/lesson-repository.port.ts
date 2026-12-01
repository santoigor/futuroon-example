import { Lesson } from '../domain/lesson.entity';
import { LessonType } from '../domain/enums/lesson-type.enum';

export interface CreateLessonInput {
  title: string;
  description?: string;
  duration: number;
  order: number;
  type: LessonType;
}

export interface UpdateLessonInput {
  title?: string;
  description?: string;
  duration?: number;
  order?: number;
  type?: LessonType;
}

export abstract class ILessonRepository {
  abstract create(
    syllabusId: string,
    input: CreateLessonInput,
  ): Promise<Lesson>;
  abstract findById(id: string): Promise<Lesson | null>;
  abstract update(id: string, input: UpdateLessonInput): Promise<Lesson>;
  abstract delete(id: string): Promise<void>;
}
