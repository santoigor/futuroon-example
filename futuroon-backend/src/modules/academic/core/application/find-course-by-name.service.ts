import { Inject, Injectable } from '@nestjs/common';
import type { ICourseRepository } from '../ports/course-repository.port';
import { Course } from '../domain/course.entity';

@Injectable()
export class FindCourseByNameService {
  constructor(@Inject('ICourseRepository') private repo: ICourseRepository) {}

  async execute(name: string): Promise<Course | null> {
    return this.repo.findByName(name);
  }
}
