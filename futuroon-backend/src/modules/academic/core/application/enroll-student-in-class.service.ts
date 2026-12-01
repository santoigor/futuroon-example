import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import {
  IEnrollmentRepository,
  EnrollStudentInput,
} from '../ports/enrollment-repository.port';
import { Enrollment } from '../domain/enrollment.entity';
import { ClassStatus } from '../domain/enums/class-status.enum';

@Injectable()
export class EnrollStudentInClassService {
  constructor(private readonly repo: IEnrollmentRepository) {}

  async execute(input: EnrollStudentInput): Promise<Enrollment> {
    const existing = await this.repo.findByStudentAndClass(
      input.studentId,
      input.classId,
    );
    if (existing) throw new ConflictException('Student already enrolled');

    const classInfo = await this.repo.getClassCapacityStatus(input.classId);
    if (!classInfo) throw new NotFoundException('Class not found');

    if (
      [ClassStatus.CANCELADA, ClassStatus.CONCLUIDA].includes(classInfo.status)
    ) {
      throw new ConflictException('Class is not open for enrollment');
    }

    const currentCount = await this.repo.countByClass(input.classId);
    if (currentCount >= classInfo.capacity) {
      throw new ConflictException('Class capacity exceeded');
    }
    return this.repo.enroll(input);
  }
}
