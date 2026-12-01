import { Injectable } from '@nestjs/common';
import {
  CreateClassJournalInput,
  CreateClassJournalResult,
  IInstructorRepository,
} from '../ports/instructor-repository.port';

@Injectable()
export class CreateClassJournalService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(
    input: CreateClassJournalInput,
  ): Promise<CreateClassJournalResult> {
    return this.repository.createClassJournal(input);
  }
}
