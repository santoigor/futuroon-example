import { Injectable } from '@nestjs/common';
import {
  IEnrollmentRepository,
  ListClassStudentsResult,
} from '../ports/enrollment-repository.port';

@Injectable()
export class ListClassStudentsService {
  constructor(private readonly repo: IEnrollmentRepository) {}

  async execute(classId: string): Promise<ListClassStudentsResult> {
    return this.repo.listStudentsByClass(classId);
  }
}
