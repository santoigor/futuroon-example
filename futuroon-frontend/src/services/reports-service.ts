import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

interface MonthlyClassReportQuery {
  year: number;
  month: number;
}

export const reportsService = {
  async getClassMonthlyReport(
    classId: string,
    query: MonthlyClassReportQuery,
  ): Promise<MonthlyClassReportResponse> {
    return api.get<MonthlyClassReportResponse>(
      `/reports/classes/${classId}/monthly`,
      { year: query.year, month: query.month },
      {
        cache: "force-cache",
        tags: [cacheTags.classes.byId(classId), cacheTags.classes.list],
      },
    );
  },

  async getStudentCertificateReport(
    studentId: string,
    type: StudentCertificateType,
  ): Promise<StudentCertificateReportResponse> {
    return api.get<StudentCertificateReportResponse>(
      `/reports/students/${studentId}/certificate`,
      { type },
      {
        cache: "force-cache",
        tags: [cacheTags.students.byId(studentId)],
      },
    );
  },
};
