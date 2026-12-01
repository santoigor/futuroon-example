"use server";

import "server-only";
import { revalidateTag } from "next/cache";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { sessionService } from "@/services/session-service";

export async function getAuthSessions(): Promise<
  ActionResult<SessionItemDto[]>
> {
  try {
    const sessions = await sessionService.list();

    return {
      success: true,
      data: sessions.data,
    };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function terminateAuthSession(
  sessionId: string,
): Promise<ActionResult<void>> {
  try {
    await sessionService.delete(sessionId);
    revalidateTag(cacheTags.auth.sessions, "max");

    return {
      success: true,
      data: undefined,
    };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
