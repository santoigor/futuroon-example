import { Injectable } from '@nestjs/common';
import {
  IAssessmentRepository,
  CreateAssessmentInput,
} from '../ports/assessment-repository.port';
import { Assessment } from '../domain/assessment.entity';

@Injectable()
export class AddAssessmentService {
  constructor(private readonly repo: IAssessmentRepository) {}

  async execute(
    syllabusId: string,
    input: CreateAssessmentInput,
  ): Promise<Assessment> {
    return this.repo.create(syllabusId, input);
  }
}
