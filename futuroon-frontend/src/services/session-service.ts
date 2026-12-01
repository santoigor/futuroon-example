import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

export const sessionService = {
  async list(): Promise<SessionsListResponseDto> {
    return api.get<SessionsListResponseDto>("/auth/sessions", undefined, {
      cache: "force-cache",
      tags: [cacheTags.auth.sessions],
    });
  },

  async delete(sessionId: string): Promise<void> {
    return api.delete<void>(`/auth/sessions/${sessionId}`);
  },
};
