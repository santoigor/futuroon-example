import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateStudentGradeInput,
  CreateStudentGradeResult,
  IInstructorRepository,
} from '../ports/instructor-repository.port';

export interface CreateStudentGradesInput {
  assessmentId: string;
  grades: CreateStudentGradeInput[];
  instructorId?: string;
}

@Injectable()
export class CreateStudentGradesService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(
    input: CreateStudentGradesInput,
  ): Promise<CreateStudentGradeResult[]> {
    if (input.grades.length === 0) {
      throw new BadRequestException(
        'Informe ao menos uma nota para lançamento.',
      );
    }

    for (const grade of input.grades) {
      if (grade.score < 0 || grade.score > 100) {
        throw new BadRequestException('score deve estar entre 0 e 100.');
      }
    }

    const ownership = await this.repository.findAssessmentOwnership(
      input.assessmentId,
    );

    if (!ownership) {
      throw new NotFoundException('Avaliação não encontrada.');
    }

    if (input.instructorId) {
      const classDetails = await this.repository.getClassDetails(
        ownership.classId,
        input.instructorId,
      );

      if (!classDetails) {
        throw new NotFoundException(
          'Avaliação não pertence a uma turma do instrutor informado.',
        );
      }
    }

    return this.repository.createStudentGrades(
      input.assessmentId,
      input.grades,
    );
  }
}
