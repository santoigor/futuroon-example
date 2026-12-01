import { Injectable } from '@nestjs/common';
import { IContactRepository } from '../ports/contact-repository.port';
import { Contact } from '../domain/contact.entity';

@Injectable()
export class RegisterContactService {
  constructor(private readonly repository: IContactRepository) {}

  async execute(dto: Partial<Contact>): Promise<Contact> {
    const contact = new Contact({
      name: dto.name,
      relationship: dto.relationship,
      phone: dto.phone,
      type: dto.type,
    });
    return this.repository.create(contact);
  }
}
