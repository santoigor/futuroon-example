"use server";

import "server-only";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { developerService } from "@/services/developer-service";

export async function getDeveloperSystem(): Promise<
  ActionResult<DeveloperSystemResponseDto>
> {
  try {
    const systemInfo = await developerService.getSystem();

    return { success: true, data: systemInfo };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getDeveloperHealth(): Promise<
  ActionResult<DeveloperHealthResponseDto>
> {
  try {
    const healthInfo = await developerService.getHealth();

    return { success: true, data: healthInfo };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getDeveloperErrors(
  params?: DeveloperErrorsQueryParams,
): Promise<ActionResult<DeveloperErrorsResponseDto>> {
  try {
    const errorLogs = await developerService.getErrors(params);

    return { success: true, data: errorLogs };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getDeveloperSecurityAlerts(
  params?: DeveloperSecurityAlertsQueryParams,
): Promise<ActionResult<DeveloperSecurityAlertsResponseDto>> {
  try {
    const alerts = await developerService.getSecurityAlerts(params);

    return { success: true, data: alerts };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function bootstrapDeveloperAdmin(
  payload: DeveloperBootstrapAdminInputDto,
): Promise<ActionResult<DeveloperBootstrapAdminResponseDto>> {
  try {
    const bootstrapResponse = await developerService.bootstrapAdmin(payload);

    return { success: true, data: bootstrapResponse };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
