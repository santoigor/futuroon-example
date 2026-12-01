import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import {
  IEnrollmentRepository,
  EnrollStudentInput,
  ListClassStudentsResult,
  ClassCapacityStatus,
} from '../../core/ports/enrollment-repository.port';
import { Enrollment } from '../../core/domain/enrollment.entity';

type EnrollmentRaw = {
  id: string;
  studentId: string;
  classId: string;
  enrolledAt: Date;
  status: string;
  student?: {
    id: string;
    name: string | null;
    socialName: string | null;
    email: string | null;
    phone: string | null;
    status: string;
  };
};

@Injectable()
export class PrismaEnrollmentRepository implements IEnrollmentRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private map(raw: EnrollmentRaw): Enrollment {
    return new Enrollment({
      id: raw.id,
      studentId: raw.studentId,
      classId: raw.classId,
      enrolledAt: raw.enrolledAt,
      status: raw.status,
    });
  }

  async enroll(input: EnrollStudentInput): Promise<Enrollment> {
    const raw = await this.client.enrollment.create({
      data: {
        studentId: input.studentId,
        classId: input.classId,
      },
    });

    return this.map(raw as EnrollmentRaw);
  }

  async findByStudentAndClass(
    studentId: string,
    classId: string,
  ): Promise<Enrollment | null> {
    const raw = await this.client.enrollment.findFirst({
      where: { studentId, classId },
    });
    if (!raw) return null;
    return this.map(raw as EnrollmentRaw);
  }

  async countByClass(classId: string): Promise<number> {
    return this.client.enrollment.count({ where: { classId } });
  }

  async getClassCapacityStatus(
    classId: string,
  ): Promise<ClassCapacityStatus | null> {
    const cls = await this.client.class.findUnique({
      where: { id: classId },
      select: { capacity: true, status: true },
    });

    if (!cls) return null;

    return {
      capacity: cls.capacity,
      status: cls.status as ClassCapacityStatus['status'],
    };
  }

  async listStudentsByClass(classId: string): Promise<ListClassStudentsResult> {
    const rows = await this.client.enrollment.findMany({
      where: { classId },
      include: { student: true },
      orderBy: { enrolledAt: 'desc' },
    });

    return {
      students: rows.map((row) => ({
        id: row.student.id,
        name: row.student.name ?? undefined,
        socialName: row.student.socialName ?? undefined,
        email: row.student.email ?? undefined,
        phone: row.student.phone ?? undefined,
        status: row.student.status,
      })),
    };
  }

  async deleteByStudentAndClass(
    studentId: string,
    classId: string,
  ): Promise<void> {
    await this.client.enrollment.delete({
      where: {
        studentId_classId: {
          studentId,
          classId,
        },
      },
    });
  }

  async deleteAllByClass(classId: string): Promise<number> {
    const result = await this.client.enrollment.deleteMany({
      where: { classId },
    });

    return result.count;
  }
}
