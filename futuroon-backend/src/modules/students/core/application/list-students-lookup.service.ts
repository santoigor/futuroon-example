import { Injectable } from '@nestjs/common';
import { IStudentRepository } from '../ports/student-repository.port';
import type { StudentLookupResult } from '../ports/student-repository.port';

@Injectable()
export class ListStudentsLookupService {
  constructor(private readonly studentRepository: IStudentRepository) {}

  execute(): Promise<StudentLookupResult[]> {
    return this.studentRepository.findAllLookup();
  }
}
