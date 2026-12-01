import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import {
  AdminImpactDashboardResult,
  AdminImpactFilters,
  IAdminImpactRepository,
  RetentionDropoutItem,
} from '../../core/ports/admin-impact-repository.port';

@Injectable()
export class PrismaAdminImpactRepository implements IAdminImpactRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  async getDashboard(
    filters: AdminImpactFilters,
  ): Promise<AdminImpactDashboardResult> {
    const studentWhere = {
      ...(filters.courseId !== undefined
        ? { courseOfInterestId: filters.courseId }
        : {}),
      ...(filters.startDate || filters.endDate
        ? {
            createdAt: {
              ...(filters.startDate ? { gte: filters.startDate } : {}),
              ...(filters.endDate ? { lte: filters.endDate } : {}),
            },
          }
        : {}),
    };

    const classWhere = {
      ...(filters.courseId !== undefined
        ? {
            syllabus: {
              courseId: filters.courseId,
            },
          }
        : {}),
      ...(filters.startDate || filters.endDate
        ? {
            createdAt: {
              ...(filters.startDate ? { gte: filters.startDate } : {}),
              ...(filters.endDate ? { lte: filters.endDate } : {}),
            },
          }
        : {}),
    };

    const journalsWhere = {
      ...(filters.courseId !== undefined
        ? {
            class: {
              syllabus: {
                courseId: filters.courseId,
              },
            },
          }
        : {}),
      ...(filters.startDate || filters.endDate
        ? {
            date: {
              ...(filters.startDate ? { gte: filters.startDate } : {}),
              ...(filters.endDate ? { lte: filters.endDate } : {}),
            },
          }
        : {}),
    };

    const [
      totalStudents,
      historicalStudents,
      completedStudents,
      dropoutStudents,
      plannedClasses,
      inProgressClasses,
      finishedClasses,
      coordinatorCount,
      instructorCount,
      classJournals,
    ] = await this.client.$transaction([
      this.client.student.count({
        where: { ...studentWhere, status: 'MATRICULADO' },
      }),
      this.client.student.count({ where: studentWhere }),
      this.client.student.count({
        where: { ...studentWhere, status: 'FORMADO' },
      }),
      this.client.student.count({
        where: { ...studentWhere, status: 'EVADIDO' },
      }),
      this.client.class.count({
        where: {
          ...classWhere,
          status: 'PLANEJADA',
        },
      }),
      this.client.class.count({
        where: {
          ...classWhere,
          status: {
            in: ['ATIVA', 'EM_ANDAMENTO'],
          },
        },
      }),
      this.client.class.count({
        where: {
          ...classWhere,
          status: {
            in: ['FINALIZADA', 'ENCERRADA'],
          },
        },
      }),
      this.client.user.count({
        where: {
          isActive: true,
          permissions: {
            some: {
              permission: {
                module: 'COORDINATOR',
              },
            },
          },
        },
      }),
      this.client.user.count({
        where: {
          isActive: true,
          permissions: {
            some: {
              permission: {
                module: 'INSTRUTOR',
              },
            },
          },
        },
      }),
      this.client.classJournal.findMany({
        where: journalsWhere,
        select: {
          lesson: {
            select: {
              duration: true,
            },
          },
        },
      }),
    ]);

    const retentionVsDropout = await this.getRetentionVsDropoutByMonth(filters);

    const totalHoursTaught = classJournals.reduce(
      (accumulator, journal) => accumulator + journal.lesson.duration,
      0,
    );

    const completionRate =
      historicalStudents > 0
        ? Number(((completedStudents / historicalStudents) * 100).toFixed(2))
        : 0;

    const dropoutRate =
      historicalStudents > 0
        ? Number(((dropoutStudents / historicalStudents) * 100).toFixed(2))
        : 0;

    return {
      totalStudents,
      completionRate,
      dropoutRate,
      totalHoursTaught,
      classDistribution: {
        planned: plannedClasses,
        inProgress: inProgressClasses,
        finished: finishedClasses,
      },
      team: {
        coordinators: coordinatorCount,
        instructors: instructorCount,
      },
      retentionVsDropout,
    };
  }

  private async getRetentionVsDropoutByMonth(
    filters: AdminImpactFilters,
  ): Promise<RetentionDropoutItem[]> {
    const monthStart = this.getMonthStart(5);
    const monthEnd = this.getMonthEnd(0);

    let index = 2;
    const queryParams: Array<Date | bigint> = [monthStart, monthEnd];
    let optionalWhere = '';

    if (filters.courseId !== undefined) {
      index += 1;
      queryParams.push(filters.courseId);
      optionalWhere += ` AND s.course_of_interest_id = $${index}`;
    }

    if (filters.startDate) {
      index += 1;
      queryParams.push(filters.startDate);
      optionalWhere += ` AND e.enrolled_at >= $${index}`;
    }

    if (filters.endDate) {
      index += 1;
      queryParams.push(filters.endDate);
      optionalWhere += ` AND e.enrolled_at <= $${index}`;
    }

    const query = `
      SELECT
        TO_CHAR(DATE_TRUNC('month', e.enrolled_at), 'YYYY-MM') AS month,
        COALESCE(SUM(CASE WHEN e.status IN ('ATIVO', 'MATRICULADO') THEN 1 ELSE 0 END), 0)::int AS "activeEnrollments",
        COALESCE(SUM(CASE WHEN e.status IN ('CONCLUIDO', 'FORMADO') THEN 1 ELSE 0 END), 0)::int AS "completedStudents",
        COALESCE(SUM(CASE WHEN e.status = 'EVADIDO' THEN 1 ELSE 0 END), 0)::int AS "dropoutStudents"
      FROM enrollments e
      INNER JOIN students s ON s.id = e.student_id
      WHERE e.enrolled_at >= $1
        AND e.enrolled_at <= $2
        ${optionalWhere}
      GROUP BY DATE_TRUNC('month', e.enrolled_at)
      ORDER BY DATE_TRUNC('month', e.enrolled_at) ASC
    `;

    const rows: RetentionDropoutItem[] = await this.client.$queryRawUnsafe<
      RetentionDropoutItem[]
    >(query, ...queryParams);

    const mapByMonth = new Map<string, RetentionDropoutItem>(
      rows.map((item) => [item.month, item]),
    );

    return Array.from({ length: 6 }, (_, monthOffset) => {
      const date = new Date();
      date.setUTCDate(1);
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCMonth(date.getUTCMonth() - (5 - monthOffset));
      const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
      const found = mapByMonth.get(month);

      return {
        month,
        activeEnrollments: found?.activeEnrollments ?? 0,
        completedStudents: found?.completedStudents ?? 0,
        dropoutStudents: found?.dropoutStudents ?? 0,
      };
    });
  }

  private getMonthStart(offsetFromCurrentMonth: number): Date {
    const now = new Date();
    return new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth() - offsetFromCurrentMonth,
        1,
        0,
        0,
        0,
      ),
    );
  }

  private getMonthEnd(offsetFromCurrentMonth: number): Date {
    const now = new Date();
    return new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth() - offsetFromCurrentMonth + 1,
        0,
        23,
        59,
        59,
      ),
    );
  }
}
