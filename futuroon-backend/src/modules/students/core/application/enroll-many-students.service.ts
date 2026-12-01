import { BadRequestException, Injectable } from '@nestjs/common';
import { Student } from '../domain/student.entity';
import { EnrollStudentCompleteService } from './enroll-student-complete.service';
import { EnrollStudentCompleteCommand } from './commands/student-enrollment.command';

export interface EnrollManyStudentsResult {
  created: Student[];
}

@Injectable()
export class EnrollManyStudentsService {
  constructor(
    private readonly enrollStudentCompleteService: EnrollStudentCompleteService,
  ) {}

  async execute(
    dtos: EnrollStudentCompleteCommand[],
  ): Promise<EnrollManyStudentsResult> {
    const created: Student[] = [];

    for (let i = 0; i < dtos.length; i++) {
      const dto = dtos[i];
      try {
        const enrolled = await this.enrollStudentCompleteService.execute(dto);
        created.push(enrolled);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error';

        // Tudo-ou-nada: aborta no primeiro erro para rollback integral.
        throw new BadRequestException(
          `Falha ao matricular o estudante de indice ${i} (email: ${dto.email}): ${errorMessage}`,
        );
      }
    }

    return {
      created,
    };
  }
}
