"use server";

import { revalidateTag } from "next/cache";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { authService } from "@/services/auth-service";
import {
  deleteSessionCookie,
  setResetPasswordCookie,
  setSessionCookie,
  setUserCookie,
  setUserRolesCookie,
} from "./session";

export async function login(data: {
  email: string;
  password: string;
}): Promise<ActionResult<ClientLoginResponse>> {
  try {
    const response = await authService.login(data);

    if (response.accessToken) {
      await setSessionCookie(response.accessToken);
      await setUserRolesCookie(response.user.roles);
      await setResetPasswordCookie(response.user.mustChangePassword);
      await setUserCookie({
        name: response.user.socialName ?? response.user.name,
        email: response.user.email,
      });
    }

    return {
      success: true,
      data: {
        roles: response.user.roles,
        mustChangePassword: response.user.mustChangePassword,
      },
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erro ao fazer login";

    return { success: false, message };
  }
}

export async function logout(): Promise<ActionResult<void>> {
  const data = await authService.logout();

  await deleteSessionCookie();
  revalidateTag(cacheTags.auth.sessions, "max");
  revalidateTag(cacheTags.profile.me, "max");

  return { success: true, data };
}

export async function redefinePassword(data: {
  newPassword: string;
}): Promise<ActionResult<void>> {
  try {
    const result = await authService.redefinePassword(data);
    return { success: true, data: result };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function healthCheck(): Promise<ActionResult<void>> {
  try {
    const backendUrl = process.env.BACKEND_URL;

    if (!backendUrl) {
      return { success: false, message: "Backend URL não configurada" };
    }

    await fetch(`${backendUrl}/health`, {
      method: "GET",
    });

    return { success: true, data: undefined };
  } catch {
    // Silently fail - it's just a ping to wake up the serverless API
    return { success: true, data: undefined };
  }
}
