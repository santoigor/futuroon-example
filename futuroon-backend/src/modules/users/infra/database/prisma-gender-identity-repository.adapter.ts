import { Injectable } from '@nestjs/common';
import { GenderIdentity } from '@prisma/client'; // Tipo do Prisma
import { IGenderIdentityRepository } from '../../core/ports/gender-identity-repository.port';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { GenderIdentity as GenderIdentityEntity } from '../../core/domain/gender-identity.entity';

@Injectable()
export class PrismaGenderIdentityRepository implements IGenderIdentityRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDomain(raw: GenderIdentity): GenderIdentityEntity {
    return new GenderIdentityEntity({
      id: raw.id,
      name: raw.name,
    });
  }

  async findAll(): Promise<GenderIdentityEntity[]> {
    const items = await this.prisma.genderIdentity.findMany({
      orderBy: { name: 'asc' },
    });

    return items.map((item) => this.toDomain(item));
  }

  async findById(id: number): Promise<GenderIdentityEntity | null> {
    const item = await this.prisma.genderIdentity.findUnique({
      where: { id },
    });

    if (!item) return null;

    return this.toDomain(item);
  }
}
