import { Assessment } from '../domain/assessment.entity';
import { AssessmentType } from '../domain/enums/assessment-type.enum';

export interface CreateAssessmentInput {
  title: string;
  weight: number;
  type: AssessmentType;
}

export abstract class IAssessmentRepository {
  abstract create(
    syllabusId: string,
    input: CreateAssessmentInput,
  ): Promise<Assessment>;
  abstract findById(id: string): Promise<Assessment | null>;
  abstract delete(id: string): Promise<void>;
}
