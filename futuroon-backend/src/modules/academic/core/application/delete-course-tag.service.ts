import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { ICourseTagRepository } from '../ports/course-tag-repository.port';

@Injectable()
export class DeleteCourseTagService {
  constructor(
    @Inject('ICourseTagRepository')
    private readonly repo: ICourseTagRepository,
  ) {}

  async execute(id: number | bigint): Promise<void> {
    const exists = await this.repo.findById(id);
    if (!exists) throw new NotFoundException('Course tag not found');
    await this.repo.delete(id);
  }
}
