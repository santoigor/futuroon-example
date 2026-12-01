import { Injectable } from '@nestjs/common';
import { ISubmittedDocumentsRepository } from '../ports/submitted-documents-repository.port';
import { SubmittedDocuments } from '../domain/submitted-documents.entity';

@Injectable()
export class RegisterSubmittedDocumentsService {
  constructor(private readonly repository: ISubmittedDocumentsRepository) {}

  async execute(dto: Partial<SubmittedDocuments>): Promise<SubmittedDocuments> {
    const doc = new SubmittedDocuments(dto);
    return this.repository.create(doc);
  }
}
