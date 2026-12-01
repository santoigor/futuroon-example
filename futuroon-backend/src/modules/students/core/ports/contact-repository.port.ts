import { Contact } from '../domain/contact.entity';

export abstract class IContactRepository {
  abstract create(contact: Contact): Promise<Contact>;
  abstract update(id: bigint, contact: Partial<Contact>): Promise<Contact>;
  abstract delete(id: bigint): Promise<void>;
  abstract findById(id: bigint): Promise<Contact | null>;
  // For relations
  abstract linkToStudent(studentId: string, contactId: bigint): Promise<void>;
  abstract unlinkFromStudent(
    studentId: string,
    contactId: bigint,
  ): Promise<void>;
  abstract findByStudentId(studentId: string): Promise<Contact[]>;
}
