import { Injectable, NotFoundException } from '@nestjs/common';
import { IEnrollmentRepository } from '../ports/enrollment-repository.port';
import { IStudentStatusRepository } from '../ports/student-status-repository.port';

@Injectable()
export class CancelEnrollmentService {
  constructor(
    private readonly repo: IEnrollmentRepository,
    private readonly studentStatusRepository: IStudentStatusRepository,
  ) {}

  async execute(studentId: string, classId: string): Promise<void> {
    const existing = await this.repo.findByStudentAndClass(studentId, classId);
    if (!existing) throw new NotFoundException('Enrollment not found');

    await this.repo.deleteByStudentAndClass(studentId, classId);
    await this.studentStatusRepository.demoteStudentsWithoutEnrollments([
      studentId,
    ]);
  }
}
