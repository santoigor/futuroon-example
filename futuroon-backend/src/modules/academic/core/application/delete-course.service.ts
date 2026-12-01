import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { ICourseRepository } from '../ports/course-repository.port';

@Injectable()
export class DeleteCourseService {
  constructor(
    @Inject('ICourseRepository')
    private readonly repo: ICourseRepository,
  ) {}

  async execute(id: number | bigint): Promise<void> {
    const exists = await this.repo.findById(id);
    if (!exists) throw new NotFoundException('Course not found');
    await this.repo.delete(id);
  }
}
