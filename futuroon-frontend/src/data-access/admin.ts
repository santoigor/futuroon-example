"use server";

import "server-only";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { adminService } from "@/services/admin-service";

export async function getAdminDashboard(
  filters?: SearchParams,
): Promise<ActionResult<AdminDashboardResponse>> {
  try {
    const dashboard = await adminService.getAdminDashboard(filters);

    return { success: true, data: dashboard };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getAdminImpactDashboard(
  filters?: SearchParams,
): Promise<ActionResult<AdminDashboardResponse>> {
  return getAdminDashboard(filters);
}

export async function getAdminDemographics(
  filters?: SearchParams,
): Promise<ActionResult<AdminDemographicsResponse>> {
  try {
    const demographics = await adminService.getAdminDemographics(filters);

    return { success: true, data: demographics };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function generateInvestorReport(
  payload: AdminInvestorReportRequest,
): Promise<ActionResult<AdminInvestorReportResponse>> {
  try {
    const report = await adminService.generateInvestorReport(payload);

    return { success: true, data: report };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
