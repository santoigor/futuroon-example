import { Inject, Injectable } from '@nestjs/common';
import {
  IAdminImpactRepository,
  InvestorReportConfig,
  InvestorReportResult,
} from '../ports/admin-impact-repository.port';

@Injectable()
export class GetInvestorReportService {
  constructor(
    @Inject(IAdminImpactRepository)
    private readonly repository: IAdminImpactRepository,
  ) {}

  async execute(config: InvestorReportConfig): Promise<InvestorReportResult> {
    const dashboard = await this.repository.getDashboard({
      courseId: config.courseId,
      startDate: config.startDate,
      endDate: config.endDate,
    });

    const result: InvestorReportResult = {};

    if (config.includeProjectMetrics) {
      result.projectMetrics = {
        totalStudents: dashboard.totalStudents,
        completionRate: dashboard.completionRate,
        dropoutRate: dashboard.dropoutRate,
        totalHoursTaught: dashboard.totalHoursTaught,
      };
    }

    if (config.includeStudentMetrics) {
      result.studentMetrics = {
        classDistribution: dashboard.classDistribution,
        retentionVsDropout: dashboard.retentionVsDropout,
      };
    }

    if (config.includeInstructorPerformance) {
      result.instructorPerformance = {
        team: dashboard.team,
      };
    }

    return result;
  }
}
