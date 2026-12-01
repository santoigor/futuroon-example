import { Injectable } from '@nestjs/common';
import { IInstructorRepository } from '../ports/instructor-repository.port';

@Injectable()
export class ListClassAssessmentsService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(params: { classId: string; instructorId?: string }) {
    return this.repository.listClassAssessments(
      params.classId,
      params.instructorId,
    );
  }
}
