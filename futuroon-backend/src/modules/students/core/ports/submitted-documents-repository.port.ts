import { SubmittedDocuments } from '../domain/submitted-documents.entity';

export abstract class ISubmittedDocumentsRepository {
  abstract create(doc: SubmittedDocuments): Promise<SubmittedDocuments>;
  abstract update(
    id: bigint,
    doc: Partial<SubmittedDocuments>,
  ): Promise<SubmittedDocuments>;
  abstract findById(id: bigint): Promise<SubmittedDocuments | null>;
}
