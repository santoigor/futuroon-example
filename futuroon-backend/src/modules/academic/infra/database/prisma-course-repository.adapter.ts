/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import {
  ICourseRepository,
  FindCoursesOptions,
} from '../../core/ports/course-repository.port';
import { Course } from '../../core/domain/course.entity';

@Injectable()
export class PrismaCourseRepository implements ICourseRepository {
  constructor(private readonly prisma: PrismaService) {}

  private map(raw: any): Course {
    return new Course({
      id: raw.id,
      name: raw.name,
      tags: (raw.courseTags || []).map((ct: any) => ({
        id: ct.tag.id,
        name: ct.tag.name,
      })),
    });
  }

  async create(
    data: Partial<Course> & { tagIds?: (number | bigint)[] },
  ): Promise<Course> {
    const created = await this.prisma.course.create({
      data: {
        name: data.name!,
        courseTags: data.tagIds
          ? {
              create: data.tagIds.map((t) => ({
                tag: { connect: { id: BigInt(t as any) } },
              })),
            }
          : undefined,
      },
      include: { courseTags: { include: { tag: true } } },
    });

    return this.map(created);
  }

  async findAll(options?: FindCoursesOptions): Promise<Course[]> {
    const raws = await this.prisma.course.findMany({
      include: { courseTags: { include: { tag: true } } },
      orderBy: { name: options?.sortOrder ?? 'asc' },
    });
    return raws.map((r) => this.map(r));
  }

  async findById(id: number | bigint): Promise<Course | null> {
    const raw = await this.prisma.course.findUnique({
      where: { id: BigInt(id as any) },
      include: { courseTags: { include: { tag: true } } },
    });
    if (!raw) return null;
    return this.map(raw);
  }

  async update(
    id: number | bigint,
    data: Partial<Course> & { tagIds?: (number | bigint)[] },
  ): Promise<Course> {
    // update name
    await this.prisma.course.update({
      where: { id: BigInt(id as any) },
      data: { name: data.name },
      include: { courseTags: { include: { tag: true } } },
    });

    // replace tags if provided
    if (data.tagIds) {
      await this.prisma.courseTagCourse.deleteMany({
        where: { course_id: BigInt(id as any) },
      });
      if (data.tagIds.length > 0) {
        await this.prisma.courseTagCourse.createMany({
          data: data.tagIds.map((t) => ({
            course_id: BigInt(id as any),
            course_tag_id: BigInt(t as any),
          })),
        });
      }
    }

    const reloaded = await this.prisma.course.findUnique({
      where: { id: BigInt(id as any) },
      include: { courseTags: { include: { tag: true } } },
    });

    return this.map(reloaded);
  }

  async delete(id: number | bigint): Promise<void> {
    await this.prisma.course.delete({ where: { id: BigInt(id as any) } });
  }

  async findByName(name: string): Promise<Course | null> {
    const raw = await this.prisma.course.findFirst({
      where: { name },
      include: { courseTags: { include: { tag: true } } },
    });
    if (!raw) return null;
    return this.map(raw);
  }
}
