"use server";

import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { coordinatorService } from "@/services/coordinator-service";

export async function getCoordinatorDashboardMetrics(
  filters?: SearchParams,
): Promise<ActionResult<CoordinatorMetricsDashboardResponse>> {
  try {
    const dashboard = await coordinatorService.getDashboardMetrics(filters);

    return { success: true, data: dashboard };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getCoordinatorDemographicsMetrics(
  filters?: SearchParams,
): Promise<ActionResult<CoordinatorMetricsDemographicsResponse>> {
  try {
    const demographics =
      await coordinatorService.getDemographicsMetrics(filters);

    return { success: true, data: demographics };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function updateCoordinatorStatus(
  id: string,
  status: "ativo" | "bloqueado",
): Promise<ActionResult<User>> {
  try {
    const isActive = status === "ativo";
    const coordenador = await coordinatorService.updateStatus(id, isActive);
    revalidateTag(cacheTags.coordinator.list, "max");
    revalidateTag(cacheTags.coordinator.byId(id), "max");
    revalidateTag(cacheTags.coordinator.dashboard, "max");
    revalidatePath("/painel/admin/usuarios");

    return { success: true, data: coordenador };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function deleteCoordinator(id: string): Promise<ActionResult> {
  try {
    const data = await coordinatorService.delete(id);
    revalidateTag(cacheTags.coordinator.list, "max");
    revalidateTag(cacheTags.coordinator.byId(id), "max");
    revalidateTag(cacheTags.coordinator.dashboard, "max");
    revalidatePath("/painel/admin/usuarios");

    return { success: true, data };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
