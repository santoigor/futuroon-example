import { Injectable, NotFoundException } from '@nestjs/common';
import {
  IInstructorRepository,
  StudentAcademicProfileResult,
} from '../ports/instructor-repository.port';

@Injectable()
export class GetStudentAcademicProfileService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(studentId: string): Promise<StudentAcademicProfileResult> {
    const data = await this.repository.getStudentAcademicProfile(studentId);

    if (!data) {
      throw new NotFoundException('Aluno não encontrado.');
    }

    return data;
  }
}
