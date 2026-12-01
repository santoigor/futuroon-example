import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import { StudentStatus } from '@/modules/students/core/domain/student-status.enum';
import { IStudentStatusRepository } from '../../core/ports/student-status-repository.port';

@Injectable()
export class PrismaStudentStatusRepository implements IStudentStatusRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  async demoteStudentsWithoutEnrollments(
    studentIds: string[],
  ): Promise<number> {
    if (studentIds.length === 0) return 0;

    const result = await this.client.student.updateMany({
      where: {
        id: { in: studentIds },
        status: StudentStatus.MATRICULADO,
        enrollments: { none: {} },
      },
      data: { status: StudentStatus.NAO_MATRICULADO },
    });

    return result.count;
  }
}
