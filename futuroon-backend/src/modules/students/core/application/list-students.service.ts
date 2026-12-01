import { Injectable } from '@nestjs/common';
import {
  IStudentRepository,
  FindAllOptions,
} from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';

export interface ListStudentsResult {
  data: Student[];
  total: number;
}

@Injectable()
export class ListStudentsService {
  constructor(private readonly studentRepository: IStudentRepository) {}

  async execute(options: FindAllOptions): Promise<ListStudentsResult> {
    const result = await this.studentRepository.findAll(options);

    return {
      data: result.data,
      total: result.total,
    };
  }
}
