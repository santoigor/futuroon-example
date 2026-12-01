import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import {
  ILessonRepository,
  CreateLessonInput,
  UpdateLessonInput,
} from '../../core/ports/lesson-repository.port';
import { Lesson } from '../../core/domain/lesson.entity';
import { LessonType } from '../../core/domain/enums/lesson-type.enum';

type LessonRaw = {
  id: string;
  title: string;
  description: string | null;
  duration: number;
  order: number;
  type: string;
  syllabusId: string;
};

@Injectable()
export class PrismaLessonRepository implements ILessonRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private map(raw: LessonRaw): Lesson {
    return new Lesson({
      id: raw.id,
      title: raw.title,
      description: raw.description ?? undefined,
      duration: raw.duration,
      order: raw.order,
      type: raw.type as LessonType,
      syllabusId: raw.syllabusId,
    });
  }

  async create(syllabusId: string, input: CreateLessonInput): Promise<Lesson> {
    const raw = await this.client.lesson.create({
      data: {
        syllabusId,
        title: input.title,
        description: input.description,
        duration: input.duration,
        order: input.order,
        type: input.type,
      },
    });

    return this.map(raw as LessonRaw);
  }

  async findById(id: string): Promise<Lesson | null> {
    const raw = await this.client.lesson.findUnique({ where: { id } });
    if (!raw) return null;
    return this.map(raw as LessonRaw);
  }

  async update(id: string, input: UpdateLessonInput): Promise<Lesson> {
    const raw = await this.client.lesson.update({
      where: { id },
      data: {
        title: input.title,
        description: input.description,
        duration: input.duration,
        order: input.order,
        type: input.type,
      },
    });

    return this.map(raw as LessonRaw);
  }

  async delete(id: string): Promise<void> {
    await this.client.lesson.delete({ where: { id } });
  }
}
