import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { ICourseRepository } from '../ports/course-repository.port';
import { Course } from '../domain/course.entity';

@Injectable()
export class UpdateCourseService {
  constructor(
    @Inject('ICourseRepository')
    private readonly repo: ICourseRepository,
  ) {}

  async execute(
    id: number | bigint,
    data: Partial<Course> & { tagIds?: (number | bigint)[] },
  ): Promise<Course> {
    const exists = await this.repo.findById(id);
    if (!exists) throw new NotFoundException('Course not found');
    return this.repo.update(id, data);
  }
}
