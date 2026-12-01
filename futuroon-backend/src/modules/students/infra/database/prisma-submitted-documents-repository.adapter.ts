import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { ISubmittedDocumentsRepository } from '../../core/ports/submitted-documents-repository.port';
import { SubmittedDocuments } from '../../core/domain/submitted-documents.entity';
import { PrismaContext } from '@/shared/infra/database/prisma-context';

@Injectable()
export class PrismaSubmittedDocumentsRepository implements ISubmittedDocumentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  async create(doc: SubmittedDocuments): Promise<SubmittedDocuments> {
    const raw = await this.client.submittedDocuments.create({
      data: {
        identityCard: doc.identityCard,
        proofOfResidence: doc.proofOfResidence,
        proofOfSchooling: doc.proofOfSchooling,
        other: doc.other,
      },
    });
    return this.map(raw as unknown as SubmittedDocumentsRaw);
  }

  async update(
    id: bigint,
    doc: Partial<SubmittedDocuments>,
  ): Promise<SubmittedDocuments> {
    const raw = await this.client.submittedDocuments.update({
      where: { id: id },
      data: {
        identityCard: doc.identityCard,
        proofOfResidence: doc.proofOfResidence,
        proofOfSchooling: doc.proofOfSchooling,
        other: doc.other,
      },
    });
    return this.map(raw as unknown as SubmittedDocumentsRaw);
  }

  async findById(id: bigint): Promise<SubmittedDocuments | null> {
    const raw = await this.client.submittedDocuments.findUnique({
      where: { id },
    });
    if (!raw) return null;
    return this.map(raw as unknown as SubmittedDocumentsRaw);
  }

  private map(raw: SubmittedDocumentsRaw): SubmittedDocuments {
    return new SubmittedDocuments({
      id: raw.id,
      identityCard: raw.identityCard,
      proofOfResidence: raw.proofOfResidence,
      proofOfSchooling: raw.proofOfSchooling,
      other: raw.other,
    });
  }
}

type SubmittedDocumentsRaw = {
  id: bigint;
  identityCard: boolean;
  proofOfResidence: boolean;
  proofOfSchooling: boolean;
  other?: string;
};
