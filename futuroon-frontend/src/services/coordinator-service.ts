import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

export const coordinatorService = {
  async getDashboardMetrics(
    filters?: SearchParams,
  ): Promise<CoordinatorMetricsDashboardResponse> {
    return api.get<CoordinatorMetricsDashboardResponse>(
      "/metrics/dashboard",
      filters,
      {
        cache: "force-cache",
        tags: [cacheTags.coordinator.dashboard],
      },
    );
  },

  async getDemographicsMetrics(
    filters?: SearchParams,
  ): Promise<CoordinatorMetricsDemographicsResponse> {
    return api.get<CoordinatorMetricsDemographicsResponse>(
      "/metrics/demographics",
      filters,
      {
        cache: "force-cache",
        tags: [cacheTags.coordinator.demographics],
      },
    );
  },

  async update(id: string, data: UpdateCoordenadorInput): Promise<User> {
    return api.put<User, UpdateCoordenadorInput>(`/coordenadores/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return api.delete<void>(`/coordenadores/${id}`);
  },

  async resetPassword(id: string): Promise<void> {
    return api.delete<void>(`/coordenadores/${id}`);
  },

  async updateStatus(id: string, isActive: boolean): Promise<User> {
    return api.put<User, { isActive: boolean }>(`/coordenadores/${id}/status`, {
      isActive,
    });
  },
};
