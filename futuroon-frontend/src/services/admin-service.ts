import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

export const adminService = {
  async getAdminDashboard(
    filters?: SearchParams,
  ): Promise<AdminDashboardResponse> {
    return api.get<AdminDashboardResponse>("/admin/impact/dashboard", filters, {
      cache: "force-cache",
      tags: [cacheTags.admin.dashboard],
    });
  },

  async getAdminDemographics(
    filters?: SearchParams,
  ): Promise<AdminDemographicsResponse> {
    return api.get<AdminDemographicsResponse>(
      "/metrics/demographics",
      filters,
      {
        cache: "force-cache",
        tags: [cacheTags.admin.demographics],
      },
    );
  },

  async generateInvestorReport(
    payload: AdminInvestorReportRequest,
  ): Promise<AdminInvestorReportResponse> {
    return api.post<AdminInvestorReportResponse, AdminInvestorReportRequest>(
      "/admin/impact/reports/investor",
      payload,
    );
  },
};
