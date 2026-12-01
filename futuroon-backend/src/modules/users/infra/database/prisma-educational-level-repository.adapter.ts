import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import { IEducationalLevelRepository } from '../../core/ports/educational-level-repository.port';
import { EducationalLevel } from '../../core/domain/educational-level.entity';

@Injectable()
export class PrismaEducationalLevelRepository implements IEducationalLevelRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  async findAll(): Promise<EducationalLevel[]> {
    const rows = await this.client.educationalLevel.findMany({
      orderBy: { id: 'asc' },
    });

    return rows.map(
      (row) =>
        new EducationalLevel({
          id: row.id,
          level: row.level,
        }),
    );
  }
}
