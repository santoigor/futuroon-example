import { Injectable, NotFoundException } from '@nestjs/common';
import { IContactRepository } from '../ports/contact-repository.port';
import { Contact } from '../domain/contact.entity';

@Injectable()
export class UpdateContactService {
  constructor(private readonly repository: IContactRepository) {}

  async execute(id: bigint, dto: Partial<Contact>): Promise<Contact> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException('Contact not found');

    return this.repository.update(id, dto);
  }
}
