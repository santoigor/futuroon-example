import { Injectable, NotFoundException } from '@nestjs/common';
import { ISyllabusRepository } from '../ports/syllabus-repository.port';
import { Syllabus } from '../domain/syllabus.entity';

@Injectable()
export class GetSyllabusService {
  constructor(private readonly repo: ISyllabusRepository) {}

  async execute(id: string): Promise<Syllabus> {
    const syllabus = await this.repo.findByIdWithRelations(id);
    if (!syllabus) throw new NotFoundException('Syllabus not found');
    return syllabus;
  }
}
