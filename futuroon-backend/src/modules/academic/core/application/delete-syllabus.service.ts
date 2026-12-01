import { Injectable, NotFoundException } from '@nestjs/common';
import { ISyllabusRepository } from '../ports/syllabus-repository.port';

@Injectable()
export class DeleteSyllabusService {
  constructor(private readonly repo: ISyllabusRepository) {}

  async execute(id: string): Promise<void> {
    const exists = await this.repo.findById(id);
    if (!exists) throw new NotFoundException('Syllabus not found');
    await this.repo.delete(id);
  }
}
