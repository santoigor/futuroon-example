import { Injectable, Inject } from '@nestjs/common';
import type { ICourseTagRepository } from '../ports/course-tag-repository.port';
import { CourseTag } from '../domain/course.entity';

@Injectable()
export class CreateCourseTagService {
  constructor(
    @Inject('ICourseTagRepository')
    private readonly repo: ICourseTagRepository,
  ) {}

  async execute(data: Partial<CourseTag>): Promise<CourseTag> {
    return this.repo.create(data as CourseTag);
  }
}
