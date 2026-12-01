import { Injectable, Inject } from '@nestjs/common';
import type { ICourseRepository } from '../ports/course-repository.port';
import { Course } from '../domain/course.entity';
import { FindCoursesOptions } from '../ports/course-repository.port';

@Injectable()
export class ListCourseLookupService {
  constructor(
    @Inject('ICourseRepository')
    private readonly repo: ICourseRepository,
  ) {}

  async execute(options?: FindCoursesOptions): Promise<Course[]> {
    return this.repo.findAll(options);
  }
}
