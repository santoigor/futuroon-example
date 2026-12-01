import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

export const developerService = {
  async getSystem(): Promise<DeveloperSystemResponseDto> {
    return api.get<DeveloperSystemResponseDto>("/developer/system", undefined, {
      cache: "force-cache",
      tags: [cacheTags.developer.system],
    });
  },

  async getHealth(): Promise<DeveloperHealthResponseDto> {
    return api.get<DeveloperHealthResponseDto>("/developer/health", undefined, {
      cache: "force-cache",
      tags: [cacheTags.developer.health],
    });
  },

  async getErrors(
    params?: DeveloperErrorsQueryParams,
  ): Promise<DeveloperErrorsResponseDto> {
    return api.get<DeveloperErrorsResponseDto>("/developer/errors", params, {
      cache: "force-cache",
      tags: [cacheTags.developer.errors],
    });
  },

  async getSecurityAlerts(
    params?: DeveloperSecurityAlertsQueryParams,
  ): Promise<DeveloperSecurityAlertsResponseDto> {
    return api.get<DeveloperSecurityAlertsResponseDto>(
      "/developer/security/alerts",
      params,
      {
        cache: "force-cache",
        tags: [cacheTags.developer.securityAlerts],
      },
    );
  },

  async bootstrapAdmin(
    payload: DeveloperBootstrapAdminInputDto,
  ): Promise<DeveloperBootstrapAdminResponseDto> {
    return api.post<
      DeveloperBootstrapAdminResponseDto,
      DeveloperBootstrapAdminInputDto
    >("/developer/bootstrap-admin", payload);
  },
};
