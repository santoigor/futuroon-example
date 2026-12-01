import { Injectable } from '@nestjs/common';
import { IContactRepository } from '../ports/contact-repository.port';
import { Contact } from '../domain/contact.entity';

@Injectable()
export class ListStudentContactsService {
  constructor(private readonly repository: IContactRepository) {}

  async execute(studentId: string): Promise<Contact[]> {
    return this.repository.findByStudentId(studentId);
  }
}
