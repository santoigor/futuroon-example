import { Injectable } from '@nestjs/common';
import {
  ILessonRepository,
  CreateLessonInput,
} from '../ports/lesson-repository.port';
import { Lesson } from '../domain/lesson.entity';

@Injectable()
export class AddLessonService {
  constructor(private readonly repo: ILessonRepository) {}

  async execute(syllabusId: string, input: CreateLessonInput): Promise<Lesson> {
    return this.repo.create(syllabusId, input);
  }
}
