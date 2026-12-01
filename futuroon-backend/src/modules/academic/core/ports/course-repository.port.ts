import { Course } from '../domain/course.entity';

export interface FindCoursesOptions {
  sortOrder?: 'asc' | 'desc';
}

export interface ICourseRepository {
  create(
    data: Partial<Course> & { tagIds?: (number | bigint)[] },
  ): Promise<Course>;
  findAll(options?: FindCoursesOptions): Promise<Course[]>;
  findById(id: number | bigint): Promise<Course | null>;
  update(
    id: number | bigint,
    data: Partial<Course> & { tagIds?: (number | bigint)[] },
  ): Promise<Course>;
  delete(id: number | bigint): Promise<void>;
  findByName(name: string): Promise<Course | null>;
}
