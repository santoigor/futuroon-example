/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
import { Injectable } from '@nestjs/common';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import {
  ICourseTagRepository,
  FindCourseTagsOptions,
} from '../../core/ports/course-tag-repository.port';
import { CourseTag } from '../../core/domain/course.entity';

@Injectable()
export class PrismaCourseTagRepository implements ICourseTagRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private map(raw: any): CourseTag {
    return { id: raw.id, name: raw.name };
  }

  async create(data: Partial<CourseTag>): Promise<CourseTag> {
    const created = await this.client.courseTag.create({
      data: { name: data.name! },
    });
    return this.map(created);
  }

  async findAll(options?: FindCourseTagsOptions): Promise<CourseTag[]> {
    const raws = await this.client.courseTag.findMany({
      orderBy: { name: options?.sortOrder ?? 'asc' },
    });
    return raws.map((r) => this.map(r));
  }

  async findById(id: number | bigint): Promise<CourseTag | null> {
    const raw = await this.client.courseTag.findUnique({
      where: { id: BigInt(id as any) },
    });
    if (!raw) return null;
    return this.map(raw);
  }

  async update(
    id: number | bigint,
    data: Partial<CourseTag>,
  ): Promise<CourseTag> {
    const updated = await this.client.courseTag.update({
      where: { id: BigInt(id as any) },
      data: { name: data.name },
    });
    return this.map(updated);
  }

  async delete(id: number | bigint): Promise<void> {
    await this.client.courseTag.delete({ where: { id: BigInt(id as any) } });
  }
}
