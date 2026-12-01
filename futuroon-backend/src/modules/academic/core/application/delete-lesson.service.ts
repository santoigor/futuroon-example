import { Injectable, NotFoundException } from '@nestjs/common';
import { ILessonRepository } from '../ports/lesson-repository.port';

@Injectable()
export class DeleteLessonService {
  constructor(private readonly repo: ILessonRepository) {}

  async execute(id: string): Promise<void> {
    const exists = await this.repo.findById(id);
    if (!exists) throw new NotFoundException('Lesson not found');
    await this.repo.delete(id);
  }
}
