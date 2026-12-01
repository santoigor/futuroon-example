import { Injectable } from '@nestjs/common';
import {
  ISyllabusRepository,
  CreateSyllabusInput,
} from '../ports/syllabus-repository.port';
import { Syllabus } from '../domain/syllabus.entity';

@Injectable()
export class CreateSyllabusService {
  constructor(private readonly repo: ISyllabusRepository) {}

  async execute(input: CreateSyllabusInput): Promise<Syllabus> {
    return this.repo.create(input);
  }
}
