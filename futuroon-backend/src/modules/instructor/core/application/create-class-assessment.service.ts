import { Injectable, BadRequestException } from '@nestjs/common';
import {
  CreateClassAssessmentInput,
  CreateClassAssessmentResult,
  IInstructorRepository,
} from '../ports/instructor-repository.port';

@Injectable()
export class CreateClassAssessmentService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(
    input: CreateClassAssessmentInput,
  ): Promise<CreateClassAssessmentResult> {
    if (input.weight < 0 || input.weight > 100) {
      throw new BadRequestException('weight deve estar entre 0 e 100.');
    }

    return this.repository.createClassAssessment(input);
  }
}
