"use server";

import "server-only";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { reportsService } from "@/services/reports-service";

interface MonthlyClassReportParams {
  year: number;
  month: number;
}

export async function getMonthlyClassReport(
  classId: string,
  params: MonthlyClassReportParams,
): Promise<ActionResult<MonthlyClassReportResponse>> {
  try {
    const report = await reportsService.getClassMonthlyReport(classId, params);
    return { success: true, data: report };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getStudentCertificateReport(
  studentId: string,
  type: StudentCertificateType,
): Promise<ActionResult<StudentCertificateReportResponse>> {
  try {
    const report = await reportsService.getStudentCertificateReport(
      studentId,
      type,
    );
    return { success: true, data: report };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
