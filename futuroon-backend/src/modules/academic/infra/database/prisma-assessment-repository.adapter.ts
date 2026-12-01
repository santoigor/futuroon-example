import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import {
  IAssessmentRepository,
  CreateAssessmentInput,
} from '../../core/ports/assessment-repository.port';
import { Assessment } from '../../core/domain/assessment.entity';
import { AssessmentType } from '../../core/domain/enums/assessment-type.enum';

type AssessmentRaw = {
  id: string;
  title: string;
  weight: number;
  type: string;
  syllabusId: string;
};

@Injectable()
export class PrismaAssessmentRepository implements IAssessmentRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private map(raw: AssessmentRaw): Assessment {
    return new Assessment({
      id: raw.id,
      title: raw.title,
      weight: raw.weight,
      type: raw.type as AssessmentType,
      syllabusId: raw.syllabusId,
    });
  }

  async create(
    syllabusId: string,
    input: CreateAssessmentInput,
  ): Promise<Assessment> {
    const raw = await this.client.assessment.create({
      data: {
        syllabusId,
        title: input.title,
        weight: input.weight,
        type: input.type,
      },
    });

    return this.map(raw as AssessmentRaw);
  }

  async findById(id: string): Promise<Assessment | null> {
    const raw = await this.client.assessment.findUnique({ where: { id } });
    if (!raw) return null;
    return this.map(raw as AssessmentRaw);
  }

  async delete(id: string): Promise<void> {
    await this.client.assessment.delete({ where: { id } });
  }
}
