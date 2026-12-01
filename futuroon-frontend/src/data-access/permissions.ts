"use server";

import "server-only";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { permissionsService } from "@/services/permissions-service";

export async function getPermissions(): Promise<
  ActionResult<Array<{ id: number; module: string; description: string }>>
> {
  try {
    const permissions = await permissionsService.list();
    return { success: true, data: permissions };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
