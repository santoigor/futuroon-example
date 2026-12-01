import { Injectable } from '@nestjs/common';
import { SexualOrientation } from '@prisma/client'; // Tipo do Prisma
import { ISexualOrientationRepository } from '../../core/ports/sexual-orientation-repository.port';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { SexualOrientation as SexualOrientationEntity } from '../../core/domain/sexual-orientation.entity';

@Injectable()
export class PrismaSexualOrientationRepository implements ISexualOrientationRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDomain(raw: SexualOrientation): SexualOrientationEntity {
    return new SexualOrientationEntity({
      id: raw.id,
      name: raw.name,
    });
  }

  async findAll(): Promise<SexualOrientationEntity[]> {
    const items = await this.prisma.sexualOrientation.findMany({
      orderBy: { name: 'asc' },
    });

    return items.map((item) => this.toDomain(item));
  }

  async findById(id: number): Promise<SexualOrientationEntity | null> {
    const item = await this.prisma.sexualOrientation.findUnique({
      where: { id },
    });

    if (!item) return null;

    return this.toDomain(item);
  }
}
