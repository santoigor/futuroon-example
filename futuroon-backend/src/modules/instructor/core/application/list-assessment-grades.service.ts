import { Injectable } from '@nestjs/common';
import { IInstructorRepository } from '../ports/instructor-repository.port';

@Injectable()
export class ListAssessmentGradesService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(params: { assessmentId: string; instructorId?: string }) {
    return this.repository.listAssessmentGrades(
      params.assessmentId,
      params.instructorId,
    );
  }
}
