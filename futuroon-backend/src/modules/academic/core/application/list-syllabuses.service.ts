import { Injectable } from '@nestjs/common';
import {
  ISyllabusRepository,
  FindSyllabusesOptions,
  FindSyllabusesResult,
} from '../ports/syllabus-repository.port';

@Injectable()
export class ListSyllabusesService {
  constructor(private readonly repo: ISyllabusRepository) {}

  async execute(options: FindSyllabusesOptions): Promise<FindSyllabusesResult> {
    return this.repo.findAll(options);
  }
}
