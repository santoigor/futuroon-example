import { Injectable } from '@nestjs/common';
import { EthnicRacialIdentification } from '@prisma/client'; // 👈 Importamos o tipo gerado pelo Prisma
import { IEthnicRacialRepository } from '../../core/ports/ethnic-racial-repository.port';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { EthnicRacial } from '../../core/domain/ethnic-racial.entity';

@Injectable()
export class PrismaEthnicRacialRepository implements IEthnicRacialRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDomain(raw: EthnicRacialIdentification): EthnicRacial {
    return new EthnicRacial({
      id: raw.id,
      name: raw.name,
      ethnicity: raw.ethnicity,
    });
  }

  async findAll(): Promise<EthnicRacial[]> {
    const items = await this.prisma.ethnicRacialIdentification.findMany({
      orderBy: { name: 'asc' },
    });

    return items.map((item) => this.toDomain(item));
  }

  async findById(id: number): Promise<EthnicRacial | null> {
    const item = await this.prisma.ethnicRacialIdentification.findUnique({
      where: { id },
    });

    if (!item) return null;

    return this.toDomain(item);
  }
}
