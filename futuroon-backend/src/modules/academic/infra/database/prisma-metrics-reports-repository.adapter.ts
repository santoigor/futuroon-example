import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import {
  DashboardMetricsResult,
  DemographicsResult,
  IMetricsReportsRepository,
  MonthlyClassReportResult,
  RecentClassItem,
  StudentCertificateData,
} from '../../core/ports/metrics-reports-repository.port';

@Injectable()
export class PrismaMetricsReportsRepository implements IMetricsReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  async getDashboardMetrics(): Promise<DashboardMetricsResult> {
    const [
      totalClasses,
      activeClasses,
      plannedClasses,
      totalStudents,
      activeStudents,
      dropoutStudents,
      instructors,
      interestedStudents,
    ] = await this.client.$transaction([
      this.client.class.count(),
      this.client.class.count({ where: { status: 'ATIVA' } }),
      this.client.class.count({ where: { status: 'PLANEJADA' } }),
      this.client.student.count(),
      this.client.student.count({ where: { status: 'MATRICULADO' } }),
      this.client.student.count({ where: { status: 'EVADIDO' } }),
      this.client.user.count({
        where: {
          permissions: {
            some: {
              permission: {
                module: 'INSTRUTOR',
              },
            },
          },
        },
      }),
      this.client.student.count({ where: { status: 'INTERESSADO' } }),
    ]);

    return {
      classes: {
        total: totalClasses,
        active: activeClasses,
        planned: plannedClasses,
      },
      students: {
        total: totalStudents,
        active: activeStudents,
        dropout: dropoutStudents,
      },
      instructors,
      interestedStudents,
    };
  }

  async getDemographics(): Promise<DemographicsResult> {
    const [neighborhoodsRaw, gendersRaw, ethnicitiesRaw, genders, ethnicities] =
      await this.client.$transaction([
        this.client.address.groupBy({
          by: ['neighborhood'],
          where: {
            personalInformation: {
              is: {
                student: {
                  isNot: null,
                },
              },
            },
          },
          _count: {
            id: true,
          },
          orderBy: {
            neighborhood: 'asc',
          },
        }),
        this.client.personalInformation.groupBy({
          by: ['genderIdentityId'],
          where: {
            student: {
              isNot: null,
            },
            genderIdentityId: {
              not: null,
            },
          },
          _count: {
            id: true,
          },
          orderBy: {
            genderIdentityId: 'asc',
          },
        }),
        this.client.personalInformation.groupBy({
          by: ['ethnicityId'],
          where: {
            student: {
              isNot: null,
            },
            ethnicityId: {
              not: null,
            },
          },
          _count: {
            id: true,
          },
          orderBy: {
            ethnicityId: 'asc',
          },
        }),
        this.client.genderIdentity.findMany({
          select: {
            id: true,
            name: true,
          },
        }),
        this.client.ethnicRacialIdentification.findMany({
          select: {
            id: true,
            name: true,
          },
        }),
      ]);

    const genderLookup = new Map(genders.map((item) => [item.id, item.name]));
    const ethnicityLookup = new Map(
      ethnicities.map((item) => [item.id, item.name]),
    );

    const getCount = (countField: unknown): number => {
      if (!countField || typeof countField !== 'object') return 0;
      const countObject = countField as { id?: number; _all?: number };
      return countObject.id ?? countObject._all ?? 0;
    };

    return {
      neighborhoods: neighborhoodsRaw.map((item) => ({
        label: item.neighborhood,
        total: getCount(item._count),
      })),
      genders: gendersRaw
        .filter((item) => item.genderIdentityId !== null)
        .map((item) => ({
          label:
            genderLookup.get(item.genderIdentityId as number) ??
            'Não informado',
          total: getCount(item._count),
        })),
      ethnicities: ethnicitiesRaw
        .filter((item) => item.ethnicityId !== null)
        .map((item) => ({
          label:
            ethnicityLookup.get(item.ethnicityId as number) ?? 'Não informado',
          total: getCount(item._count),
        })),
    };
  }

  async listRecentClasses(limit: number): Promise<RecentClassItem[]> {
    const rows = await this.client.class.findMany({
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        syllabus: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return rows.map((item) => ({
      id: item.id,
      code: item.code,
      status: item.status,
      createdAt: item.createdAt,
      startDate: item.startDate,
      endDate: item.endDate,
      syllabus: {
        id: item.syllabus.id,
        title: item.syllabus.title,
      },
    }));
  }

  async getMonthlyClassReport(
    classId: string,
    year: number,
    month: number,
  ): Promise<MonthlyClassReportResult | null> {
    const monthStart = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
    const monthEnd = new Date(Date.UTC(year, month, 0, 23, 59, 59));

    const row = await this.client.class.findUnique({
      where: {
        id: classId,
      },
      include: {
        syllabus: {
          include: {
            lessons: {
              orderBy: {
                order: 'asc',
              },
            },
          },
        },
        enrollments: {
          include: {
            student: true,
          },
        },
      },
    });

    if (!row) {
      return null;
    }

    const intersectsMonth =
      row.startDate <= monthEnd && row.endDate >= monthStart;
    if (!intersectsMonth) {
      return {
        class: {
          id: row.id,
          code: row.code,
          status: row.status,
          startDate: row.startDate,
          endDate: row.endDate,
          startTime: row.startTime,
          endTime: row.endTime,
        },
        syllabus: {
          id: row.syllabus.id,
          title: row.syllabus.title,
          description: row.syllabus.description,
          totalHours: row.syllabus.totalHours,
        },
        lessons: [],
        enrollments: row.enrollments.map((enrollment) => ({
          studentId: enrollment.student.id,
          studentName: enrollment.student.name,
          studentEmail: enrollment.student.email,
          status: enrollment.status,
        })),
      };
    }

    return {
      class: {
        id: row.id,
        code: row.code,
        status: row.status,
        startDate: row.startDate,
        endDate: row.endDate,
        startTime: row.startTime,
        endTime: row.endTime,
      },
      syllabus: {
        id: row.syllabus.id,
        title: row.syllabus.title,
        description: row.syllabus.description,
        totalHours: row.syllabus.totalHours,
      },
      lessons: row.syllabus.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        duration: lesson.duration,
        order: lesson.order,
        type: lesson.type,
      })),
      enrollments: row.enrollments.map((enrollment) => ({
        studentId: enrollment.student.id,
        studentName: enrollment.student.name,
        studentEmail: enrollment.student.email,
        status: enrollment.status,
      })),
    };
  }

  async getStudentCertificateData(
    studentId: string,
  ): Promise<StudentCertificateData | null> {
    const row = await this.client.student.findUnique({
      where: {
        id: studentId,
      },
      include: {
        enrollments: {
          orderBy: {
            enrolledAt: 'desc',
          },
          take: 1,
          include: {
            class: {
              select: {
                id: true,
                code: true,
                syllabus: {
                  select: {
                    course: {
                      select: {
                        id: true,
                        name: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!row) {
      return null;
    }

    const latestEnrollment = row.enrollments[0];

    return {
      student: {
        id: row.id,
        name: row.name,
        socialName: row.socialName,
        email: row.email,
        status: row.status,
      },
      enrollment: latestEnrollment
        ? {
            class: {
              id: latestEnrollment.class.id,
              code: latestEnrollment.class.code,
            },
            course: {
              id: latestEnrollment.class.syllabus.course.id.toString(),
              name: latestEnrollment.class.syllabus.course.name,
            },
            enrolledAt: latestEnrollment.enrolledAt,
          }
        : undefined,
    };
  }
}
