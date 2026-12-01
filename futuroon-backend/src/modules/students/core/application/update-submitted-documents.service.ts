import { Injectable, NotFoundException } from '@nestjs/common';
import { ISubmittedDocumentsRepository } from '../ports/submitted-documents-repository.port';
import { SubmittedDocuments } from '../domain/submitted-documents.entity';

@Injectable()
export class UpdateSubmittedDocumentsService {
  constructor(private readonly repository: ISubmittedDocumentsRepository) {}

  async execute(
    id: bigint,
    dto: Partial<SubmittedDocuments>,
  ): Promise<SubmittedDocuments> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException('Documents not found');

    return this.repository.update(id, dto);
  }
}
