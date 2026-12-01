import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { IContactRepository } from '../../core/ports/contact-repository.port';
import { Contact } from '../../core/domain/contact.entity';
import { PrismaContext } from '@/shared/infra/database/prisma-context';

type ContactRaw = {
  id: bigint;
  name: string;
  relationship: string;
  phone: string;
  type: string;
};

@Injectable()
export class PrismaContactRepository implements IContactRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  async create(contact: Contact): Promise<Contact> {
    const raw = await this.client.contact.create({
      data: {
        name: contact.name,
        relationship: contact.relationship,
        phone: contact.phone,
        type: contact.type,
      },
    });
    return this.map(raw as unknown as ContactRaw);
  }

  async update(id: bigint, contact: Partial<Contact>): Promise<Contact> {
    const raw = await this.client.contact.update({
      where: { id },
      data: {
        name: contact.name,
        relationship: contact.relationship,
        phone: contact.phone,
        type: contact.type,
      },
    });
    return this.map(raw as unknown as ContactRaw);
  }

  async delete(id: bigint): Promise<void> {
    await this.client.contact.delete({ where: { id } });
  }

  async findById(id: bigint): Promise<Contact | null> {
    const raw = await this.client.contact.findUnique({ where: { id } });
    if (!raw) return null;
    return this.map(raw as unknown as ContactRaw);
  }

  async linkToStudent(studentId: string, contactId: bigint): Promise<void> {
    await this.client.studentContact.create({
      data: {
        studentId,
        contactId,
      },
    });
  }

  async unlinkFromStudent(studentId: string, contactId: bigint): Promise<void> {
    await this.client.studentContact.deleteMany({
      where: {
        studentId,
        contactId,
      },
    });
  }

  async findByStudentId(studentId: string): Promise<Contact[]> {
    const raw = await this.client.studentContact.findMany({
      where: { studentId },
      include: { contact: true },
    });
    return raw.map((r) => this.map(r.contact as unknown as ContactRaw));
  }

  private map(raw: ContactRaw): Contact {
    return new Contact({
      id: BigInt(raw.id),
      name: raw.name,
      relationship: raw.relationship,
      phone: raw.phone,
      type: raw.type,
    });
  }
}
