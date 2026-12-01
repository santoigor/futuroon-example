import { Injectable } from '@nestjs/common';
import {
  IInstructorRepository,
  InstructorClassJournalListItem,
} from '../ports/instructor-repository.port';

@Injectable()
export class ListClassJournalsService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(params: {
    classId: string;
    instructorId?: string;
  }): Promise<InstructorClassJournalListItem[]> {
    return this.repository.listClassJournals(
      params.classId,
      params.instructorId,
    );
  }
}
