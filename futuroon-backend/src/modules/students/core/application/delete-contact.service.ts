import { Injectable, NotFoundException } from '@nestjs/common';
import { IContactRepository } from '../ports/contact-repository.port';

@Injectable()
export class DeleteContactService {
  constructor(private readonly repository: IContactRepository) {}

  async execute(id: bigint): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException('Contact not found');

    await this.repository.delete(id);
  }
}
