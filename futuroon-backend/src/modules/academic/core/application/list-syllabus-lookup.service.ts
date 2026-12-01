import { Injectable } from '@nestjs/common';
import {
  ISyllabusRepository,
  SyllabusLookup,
} from '../ports/syllabus-repository.port';

@Injectable()
export class ListSyllabusLookupService {
  constructor(private readonly repo: ISyllabusRepository) {}

  async execute(): Promise<SyllabusLookup[]> {
    return this.repo.findAllLookup();
  }
}
