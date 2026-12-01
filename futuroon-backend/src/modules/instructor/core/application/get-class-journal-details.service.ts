import { Injectable } from '@nestjs/common';
import {
  IInstructorRepository,
  InstructorClassJournalDetailsResult,
} from '../ports/instructor-repository.port';

@Injectable()
export class GetClassJournalDetailsService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(params: {
    journalId: string;
    instructorId?: string;
  }): Promise<InstructorClassJournalDetailsResult | null> {
    return this.repository.getClassJournal(
      params.journalId,
      params.instructorId,
    );
  }
}
