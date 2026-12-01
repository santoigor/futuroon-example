export interface DashboardMetricsResult {
  classes: {
    total: number;
    active: number;
    planned: number;
  };
  students: {
    total: number;
    active: number;
    dropout: number;
  };
  instructors: number;
  interestedStudents: number;
}

export interface DemographicItem {
  label: string;
  total: number;
}

export interface DemographicsResult {
  neighborhoods: DemographicItem[];
  genders: DemographicItem[];
  ethnicities: DemographicItem[];
}

export interface RecentClassItem {
  id: string;
  code: string;
  status: string;
  createdAt: Date;
  startDate: Date;
  endDate: Date;
  syllabus: {
    id: string;
    title: string;
  };
}

export interface MonthlyClassReportResult {
  class: {
    id: string;
    code: string;
    status: string;
    startDate: Date;
    endDate: Date;
    startTime: string;
    endTime: string;
  };
  syllabus: {
    id: string;
    title: string;
    description?: string | null;
    totalHours: number;
  };
  lessons: Array<{
    id: string;
    title: string;
    description?: string | null;
    duration: number;
    order: number;
    type: string;
  }>;
  enrollments: Array<{
    studentId: string;
    studentName?: string | null;
    studentEmail?: string | null;
    status: string;
  }>;
}

export type CertificateType = 'CONCLUSION' | 'ENROLLMENT';

export interface StudentCertificateData {
  student: {
    id: string;
    name?: string | null;
    socialName?: string | null;
    email?: string | null;
    status: string;
  };
  enrollment?: {
    class: {
      id: string;
      code: string;
    };
    course: {
      id: string;
      name: string;
    };
    enrolledAt: Date;
  };
}

export abstract class IMetricsReportsRepository {
  abstract getDashboardMetrics(): Promise<DashboardMetricsResult>;
  abstract getDemographics(): Promise<DemographicsResult>;
  abstract listRecentClasses(limit: number): Promise<RecentClassItem[]>;
  abstract getMonthlyClassReport(
    classId: string,
    year: number,
    month: number,
  ): Promise<MonthlyClassReportResult | null>;
  abstract getStudentCertificateData(
    studentId: string,
  ): Promise<StudentCertificateData | null>;
}
