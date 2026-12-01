import { Injectable, NotFoundException } from '@nestjs/common';
import {
  IInstructorRepository,
  InstructorClassDetailsResult,
} from '../ports/instructor-repository.port';

@Injectable()
export class GetInstructorClassDetailsService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(params: {
    classId: string;
    instructorId?: string;
  }): Promise<InstructorClassDetailsResult> {
    const data = await this.repository.getClassDetails(
      params.classId,
      params.instructorId,
    );

    if (!data) {
      throw new NotFoundException('Turma não encontrada para o instrutor.');
    }

    return data;
  }
}
