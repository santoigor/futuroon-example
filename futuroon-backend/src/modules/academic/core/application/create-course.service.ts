import { Injectable, Inject } from '@nestjs/common';
import type { ICourseRepository } from '../ports/course-repository.port';
import { Course } from '../domain/course.entity';

@Injectable()
export class CreateCourseService {
  constructor(
    @Inject('ICourseRepository')
    private readonly repo: ICourseRepository,
  ) {}

  async execute(
    data: Partial<Course> & { tagIds?: (number | bigint)[] },
  ): Promise<Course> {
    return this.repo.create(data);
  }
}
