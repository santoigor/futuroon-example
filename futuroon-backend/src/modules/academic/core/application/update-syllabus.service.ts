import { Injectable, NotFoundException } from '@nestjs/common';
import {
  ISyllabusRepository,
  UpdateSyllabusInput,
} from '../ports/syllabus-repository.port';
import { Syllabus } from '../domain/syllabus.entity';

@Injectable()
export class UpdateSyllabusService {
  constructor(private readonly repo: ISyllabusRepository) {}

  async execute(id: string, input: UpdateSyllabusInput): Promise<Syllabus> {
    const exists = await this.repo.findById(id);
    if (!exists) throw new NotFoundException('Syllabus not found');
    return this.repo.update(id, input);
  }
}
