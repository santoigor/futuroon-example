import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { ICourseRepository } from '../ports/course-repository.port';
import { Course } from '../domain/course.entity';

@Injectable()
export class GetCourseService {
  constructor(
    @Inject('ICourseRepository')
    private readonly repo: ICourseRepository,
  ) {}

  async execute(id: number | bigint): Promise<Course> {
    const course = await this.repo.findById(id);
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }
}
