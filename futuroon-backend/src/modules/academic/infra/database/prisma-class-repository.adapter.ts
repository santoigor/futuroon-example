/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import {
  IClassRepository,
  FindClassesOptions,
  FindClassesResult,
  ClassListData,
  ClassLiteItem,
  CreateClassInput,
  UpdateClassInput,
  ClassDashboardData,
  ClassDeletionImpact,
} from '../../core/ports/class-repository.port';
import { Class, ClassLookup } from '../../core/domain/class.entity';
import { ClassStatus } from '../../core/domain/enums/class-status.enum';

type ClassRaw = {
  id: string;
  code: string;
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime: string;
  daysOfWeek: number[];
  room: string | null;
  capacity: number;
  status: string;
  instructorId: string;
  syllabusId: string;
  createdAt: Date;
  updatedAt: Date;
};

type ClassDashboardRaw = ClassRaw & {
  instructor: {
    id: string;
    name: string | null;
    email: string;
    isActive: boolean;
  };
  syllabus: {
    title: string;
  };
};

type ClassListRaw = ClassRaw & {
  instructor: {
    name: string | null;
  };
  syllabus: {
    title: string;
    course: {
      name: string;
      courseTags: { tag: { name: string } }[];
    };
  };
};

@Injectable()
export class PrismaClassRepository implements IClassRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private isPrismaErrorWithCode(error: unknown, code: string): boolean {
    if (typeof error !== 'object' || error === null) {
      return false;
    }

    const maybePrismaError = error as { code?: unknown };
    return maybePrismaError.code === code;
  }

  private map(raw: ClassRaw): Class {
    return new Class({
      id: raw.id,
      code: raw.code,
      startDate: raw.startDate,
      endDate: raw.endDate,
      startTime: raw.startTime,
      endTime: raw.endTime,
      daysOfWeek: raw.daysOfWeek,
      room: raw.room ?? undefined,
      capacity: raw.capacity,
      status: raw.status as ClassStatus,
      instructorId: raw.instructorId,
      syllabusId: raw.syllabusId,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  private mapList(raw: ClassListRaw): ClassListData {
    return {
      class: this.map(raw),
      instructorName: raw.instructor.name ?? undefined,
      syllabusName: raw.syllabus.title,
      courseName: raw.syllabus.course?.name,
      courseTagName: raw.syllabus.course?.courseTags?.[0]?.tag.name,
    };
  }

  async findAll(options: FindClassesOptions): Promise<FindClassesResult> {
    const where = {
      ...(options.status ? { status: options.status } : {}),
      ...(options.courseId
        ? { syllabus: { courseId: BigInt(options.courseId as any) } }
        : {}),
      ...(options.date
        ? {
            startDate: { lte: options.date },
            endDate: { gte: options.date },
          }
        : {}),
    };

    const [data, total] = await this.client.$transaction([
      this.client.class.findMany({
        where,
        include: {
          instructor: {
            select: {
              name: true,
            },
          },
          syllabus: {
            select: {
              title: true,
              course: {
                select: {
                  name: true,
                  courseTags: {
                    select: { tag: { select: { name: true } } },
                    take: 1,
                  },
                },
              },
            },
          },
        },
        orderBy: { startDate: options.sortOrder ?? 'desc' },
        skip: options.page * options.pageSize,
        take: options.pageSize,
      }),
      this.client.class.count({ where }),
    ]);

    return {
      data: data.map((raw) => this.mapList(raw as ClassListRaw)),
      total,
    };
  }

  async findAllLookup(): Promise<ClassLookup[]> {
    const rows = await this.client.class.findMany({
      select: { id: true, code: true },
      orderBy: { code: 'asc' },
    });

    return rows.map((raw) => ({
      id: raw.id,
      code: raw.code,
    }));
  }

  async findById(id: string): Promise<Class | null> {
    const raw = await this.client.class.findUnique({ where: { id } });
    if (!raw) return null;
    return this.map(raw as ClassRaw);
  }

  async findDashboardById(id: string): Promise<ClassDashboardData | null> {
    const raw = await this.client.class.findUnique({
      where: { id },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
          },
        },
        syllabus: {
          select: {
            title: true,
          },
        },
      },
    });

    if (!raw) return null;

    const dashboardRaw = raw as ClassDashboardRaw;

    return {
      class: this.map(dashboardRaw),
      instructorName: dashboardRaw.instructor.name ?? undefined,
      instructor: {
        id: dashboardRaw.instructor.id,
        name: dashboardRaw.instructor.name ?? '',
        email: dashboardRaw.instructor.email,
        isActive: dashboardRaw.instructor.isActive,
      },
      syllabusName: dashboardRaw.syllabus.title,
    };
  }

  async create(input: CreateClassInput): Promise<Class> {
    const raw = await this.client.class.create({
      data: {
        code: input.code,
        startDate: input.startDate,
        endDate: input.endDate,
        startTime: input.startTime,
        endTime: input.endTime,
        daysOfWeek: input.daysOfWeek,
        room: input.room,
        capacity: input.capacity,
        status: input.status,
        instructorId: input.instructorId,
        syllabusId: input.syllabusId,
      },
    });

    return this.map(raw as ClassRaw);
  }

  async update(id: string, input: UpdateClassInput): Promise<Class> {
    try {
      const raw = await this.client.class.update({
        where: { id },
        data: {
          code: input.code,
          startDate: input.startDate,
          endDate: input.endDate,
          startTime: input.startTime,
          endTime: input.endTime,
          daysOfWeek: input.daysOfWeek,
          room: input.room,
          capacity: input.capacity,
          status: input.status,
          instructorId: input.instructorId,
          syllabusId: input.syllabusId,
        },
      });

      return this.map(raw as ClassRaw);
    } catch (error) {
      if (this.isPrismaErrorWithCode(error, 'P2002')) {
        throw new ConflictException(
          'Ja existe uma turma com o codigo informado.',
        );
      }

      throw error;
    }
  }

  async updateStatus(id: string, status: ClassStatus): Promise<Class> {
    const raw = await this.client.class.update({
      where: { id },
      data: { status },
    });

    return this.map(raw as ClassRaw);
  }

  async findLite(): Promise<ClassLiteItem[]> {
    const rows = await this.client.class.findMany({
      select: {
        id: true,
        code: true,
        syllabus: {
          select: {
            course: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        code: 'asc',
      },
    });

    return rows.map((row) => ({
      id: row.id,
      name: row.code,
      course: row.syllabus.course.name,
    }));
  }

  async getDeletionImpact(id: string): Promise<ClassDeletionImpact> {
    const [
      enrollments,
      journals,
      attendances,
      assessments,
      grades,
      pedagogicalNotes,
    ] = await Promise.all([
      this.client.enrollment.count({ where: { classId: id } }),
      this.client.classJournal.count({ where: { classId: id } }),
      this.client.attendance.count({
        where: { classJournal: { classId: id } },
      }),
      this.client.classAssessment.count({ where: { classId: id } }),
      this.client.studentGrade.count({
        where: {
          OR: [
            { classAssessment: { classId: id } },
            { enrollment: { classId: id } },
          ],
        },
      }),
      this.client.pedagogicalNote.count({ where: { classId: id } }),
    ]);

    return {
      enrollments,
      journals,
      attendances,
      assessments,
      grades,
      pedagogicalNotes,
    };
  }

  async delete(id: string): Promise<void> {
    await this.client.class.delete({ where: { id } });
  }
}
