import { Injectable, NotFoundException } from '@nestjs/common';
import {
  ILessonRepository,
  UpdateLessonInput,
} from '../ports/lesson-repository.port';
import { Lesson } from '../domain/lesson.entity';

@Injectable()
export class UpdateLessonService {
  constructor(private readonly repo: ILessonRepository) {}

  async execute(id: string, input: UpdateLessonInput): Promise<Lesson> {
    const exists = await this.repo.findById(id);
    if (!exists) throw new NotFoundException('Lesson not found');
    return this.repo.update(id, input);
  }
}
