import { Injectable, Inject } from '@nestjs/common';
import type { ICourseTagRepository } from '../ports/course-tag-repository.port';
import { CourseTag } from '../domain/course.entity';
import { FindCourseTagsOptions } from '../ports/course-tag-repository.port';

@Injectable()
export class ListCourseTagsService {
  constructor(
    @Inject('ICourseTagRepository')
    private readonly repo: ICourseTagRepository,
  ) {}

  async execute(options?: FindCourseTagsOptions): Promise<CourseTag[]> {
    return this.repo.findAll(options);
  }
}
