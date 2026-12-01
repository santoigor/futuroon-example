import { getSessionToken } from "@/data-access/session";
import { api, getHeaders } from "@/lib/api-client";
import type { LoginInput } from "@/lib/validations/auth";

export const authService = {
  async login(credentials: LoginInput): Promise<LoginResponse> {
    return api.post<LoginResponse, LoginInput>("/auth/login", credentials);
  },

  async logout(): Promise<void> {
    const token = await getSessionToken();

    await fetch(`${process.env.BACKEND_URL}/auth/login`, {
      method: "POST",
      headers: await getHeaders(token),
    });
  },

  async redefinePassword(data: RedefinePasswordDto): Promise<void> {
    return api.post<void, RedefinePasswordDto>("/auth/redefine-password", data);
  },
};
