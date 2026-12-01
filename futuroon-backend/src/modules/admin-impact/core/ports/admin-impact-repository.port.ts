export interface AdminImpactFilters {
  courseId?: bigint;
  startDate?: Date;
  endDate?: Date;
}

export interface TeamDistribution {
  coordinators: number;
  instructors: number;
}

export interface ClassStatusDistribution {
  planned: number;
  inProgress: number;
  finished: number;
}

export interface RetentionDropoutItem {
  month: string;
  activeEnrollments: number;
  completedStudents: number;
  dropoutStudents: number;
}

export interface AdminImpactDashboardResult {
  totalStudents: number;
  completionRate: number;
  dropoutRate: number;
  totalHoursTaught: number;
  classDistribution: ClassStatusDistribution;
  team: TeamDistribution;
  retentionVsDropout: RetentionDropoutItem[];
}

export interface InvestorProjectMetrics {
  totalStudents: number;
  completionRate: number;
  dropoutRate: number;
  totalHoursTaught: number;
}

export interface InvestorStudentMetrics {
  classDistribution: ClassStatusDistribution;
  retentionVsDropout: RetentionDropoutItem[];
}

export interface InvestorInstructorPerformance {
  team: TeamDistribution;
}

export interface InvestorReportConfig {
  courseId?: bigint;
  startDate?: Date;
  endDate?: Date;
  includeProjectMetrics?: boolean;
  includeStudentMetrics?: boolean;
  includeInstructorPerformance?: boolean;
}

export interface InvestorReportResult {
  projectMetrics?: InvestorProjectMetrics;
  studentMetrics?: InvestorStudentMetrics;
  instructorPerformance?: InvestorInstructorPerformance;
}

export abstract class IAdminImpactRepository {
  abstract getDashboard(
    filters: AdminImpactFilters,
  ): Promise<AdminImpactDashboardResult>;
}
