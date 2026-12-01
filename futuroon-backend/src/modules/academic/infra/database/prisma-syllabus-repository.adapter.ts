/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import {
  ISyllabusRepository,
  SyllabusLookup,
  FindSyllabusesOptions,
  FindSyllabusesResult,
  CreateSyllabusInput,
  UpdateSyllabusInput,
} from '../../core/ports/syllabus-repository.port';
import { Syllabus } from '../../core/domain/syllabus.entity';
import { Lesson } from '../../core/domain/lesson.entity';
import { Assessment } from '../../core/domain/assessment.entity';
import { LessonType } from '../../core/domain/enums/lesson-type.enum';
import { AssessmentType } from '../../core/domain/enums/assessment-type.enum';

type LessonRaw = {
  id: string;
  title: string;
  description: string | null;
  duration: number;
  order: number;
  type: string;
  syllabusId: string;
};

type AssessmentRaw = {
  id: string;
  title: string;
  weight: number;
  type: string;
  syllabusId: string;
};

type SyllabusRaw = {
  id: string;
  title: string;
  description: string | null;
  totalHours: number;
  objectives: string[];
  courseId: bigint;
  createdAt: Date;
  updatedAt: Date;
  lessons?: LessonRaw[];
  assessments?: AssessmentRaw[];
};

type SyllabusLookupRaw = {
  id: string;
  title: string;
  course: {
    id: bigint;
    name: string;
  };
};

@Injectable()
export class PrismaSyllabusRepository implements ISyllabusRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private map(raw: SyllabusRaw): Syllabus {
    return new Syllabus({
      id: raw.id,
      title: raw.title,
      description: raw.description ?? undefined,
      totalHours: raw.totalHours,
      objectives: raw.objectives ?? [],
      courseId: BigInt(raw.courseId),
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      lessons: (raw.lessons ?? []).map(
        (lesson) =>
          new Lesson({
            id: lesson.id,
            title: lesson.title,
            description: lesson.description ?? undefined,
            duration: lesson.duration,
            order: lesson.order,
            type: lesson.type as LessonType,
            syllabusId: lesson.syllabusId,
          }),
      ),
      assessments: (raw.assessments ?? []).map(
        (assessment) =>
          new Assessment({
            id: assessment.id,
            title: assessment.title,
            weight: assessment.weight,
            type: assessment.type as AssessmentType,
            syllabusId: assessment.syllabusId,
          }),
      ),
    });
  }

  async findAll(options: FindSyllabusesOptions): Promise<FindSyllabusesResult> {
    const where = {
      ...(options.title
        ? { title: { contains: options.title, mode: 'insensitive' as const } }
        : {}),
      ...(options.courseId
        ? { courseId: BigInt(options.courseId as any) }
        : {}),
    };

    const [data, total] = await this.client.$transaction([
      this.client.syllabus.findMany({
        where,
        orderBy: { createdAt: options.sortOrder ?? 'desc' },
        skip: options.page * options.pageSize,
        take: options.pageSize,
      }),
      this.client.syllabus.count({ where }),
    ]);

    return {
      data: data.map((raw) => this.map(raw as SyllabusRaw)),
      total,
    };
  }

  async findAllLookup(): Promise<SyllabusLookup[]> {
    const raws = await this.client.syllabus.findMany({
      select: {
        id: true,
        title: true,
        course: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { title: 'asc' },
    });

    return raws.map((raw) => {
      const item = raw as SyllabusLookupRaw;

      return {
        id: item.id,
        title: item.title,
        course: {
          id: Number(item.course.id),
          name: item.course.name,
        },
      };
    });
  }

  async findById(id: string): Promise<Syllabus | null> {
    const raw = await this.client.syllabus.findUnique({
      where: { id },
    });
    if (!raw) return null;
    return this.map(raw as SyllabusRaw);
  }

  async findByIdWithRelations(id: string): Promise<Syllabus | null> {
    const raw = await this.client.syllabus.findUnique({
      where: { id },
      include: {
        lessons: { orderBy: { order: 'asc' } },
        assessments: { orderBy: { title: 'asc' } },
      },
    });
    if (!raw) return null;
    return this.map(raw as SyllabusRaw);
  }

  async create(input: CreateSyllabusInput): Promise<Syllabus> {
    const raw = await this.client.syllabus.create({
      data: {
        title: input.title,
        description: input.description,
        totalHours: input.totalHours,
        objectives: input.objectives,
        courseId: BigInt(input.courseId as any),
        lessons: input.lessons
          ? {
              create: input.lessons.map((lesson) => ({
                title: lesson.title,
                description: lesson.description,
                duration: lesson.duration,
                order: lesson.order,
                type: lesson.type,
              })),
            }
          : undefined,
      },
      include: {
        lessons: { orderBy: { order: 'asc' } },
        assessments: { orderBy: { title: 'asc' } },
      },
    });

    return this.map(raw as SyllabusRaw);
  }

  async update(id: string, input: UpdateSyllabusInput): Promise<Syllabus> {
    const raw = await this.client.syllabus.update({
      where: { id },
      data: {
        title: input.title,
        description: input.description,
        totalHours: input.totalHours,
        objectives: input.objectives,
        courseId:
          input.courseId !== undefined
            ? BigInt(input.courseId as any)
            : undefined,
        lessons: input.lessons
          ? {
              deleteMany: {},
              create: input.lessons.map((lesson) => ({
                title: lesson.title,
                description: lesson.description,
                duration: lesson.duration,
                order: lesson.order,
                type: lesson.type,
              })),
            }
          : undefined,
      },
      include: {
        lessons: { orderBy: { order: 'asc' } },
        assessments: { orderBy: { title: 'asc' } },
      },
    });

    return this.map(raw as SyllabusRaw);
  }

  async delete(id: string): Promise<void> {
    await this.client.syllabus.delete({ where: { id } });
  }
}
