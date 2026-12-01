import { CourseTag } from '../domain/course.entity';

export interface FindCourseTagsOptions {
  sortOrder?: 'asc' | 'desc';
}

export interface ICourseTagRepository {
  create(data: Partial<CourseTag>): Promise<CourseTag>;
  findAll(options?: FindCourseTagsOptions): Promise<CourseTag[]>;
  findById(id: number | bigint): Promise<CourseTag | null>;
  update(id: number | bigint, data: Partial<CourseTag>): Promise<CourseTag>;
  delete(id: number | bigint): Promise<void>;
}
