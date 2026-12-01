/** biome-ignore-all lint/correctness/noUnusedVariables: tipos globais consumidos por módulos do domínio */

interface AdminClassDistribution {
  planned: number;
  inProgress: number;
  finished: number;
}

interface AdminTeamSummary {
  coordinators: number;
  instructors: number;
}

interface AdminRetentionVsDropoutPoint {
  month: string;
  activeEnrollments: number;
  completedStudents: number;
  dropoutStudents: number;
}

interface AdminDemographicsMetric {
  label: string;
  total: number;
}

interface AdminDemographicsResponse {
  neighborhoods: AdminDemographicsMetric[];
  genders: AdminDemographicsMetric[];
  ethnicities: AdminDemographicsMetric[];
}

interface AdminDashboardResponse {
  totalStudents: number;
  completionRate: number;
  dropoutRate: number;
  totalHoursTaught: number;
  classDistribution: AdminClassDistribution;
  team: AdminTeamSummary;
  retentionVsDropout: AdminRetentionVsDropoutPoint[];
}

interface AdminInvestorReportRequest {
  courseId?: string;
  startDate?: string;
  endDate?: string;
  includeProjectMetrics: boolean;
  includeStudentMetrics: boolean;
  includeInstructorPerformance: boolean;
}

interface AdminInvestorProjectMetrics {
  totalStudents: number;
  completionRate: number;
  dropoutRate: number;
  totalHoursTaught: number;
}

interface AdminInvestorStudentMetrics {
  classDistribution: AdminClassDistribution;
  retentionVsDropout: AdminRetentionVsDropoutPoint[];
}

interface AdminInvestorInstructorPerformance {
  team: AdminTeamSummary;
}

interface AdminInvestorReportResponse {
  projectMetrics?: AdminInvestorProjectMetrics;
  studentMetrics?: AdminInvestorStudentMetrics;
  instructorPerformance?: AdminInvestorInstructorPerformance;
}
