import { HttpResponse, http } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "../../mocks/server";

const revalidateTagMock = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({
  revalidateTag: revalidateTagMock,
}));

vi.mock("@/data-access/session", () => ({
  getSessionToken: vi.fn(async () => undefined),
  setSessionCookie: vi.fn(async () => undefined),
  setUserRolesCookie: vi.fn(async () => ({ success: true })),
  setResetPasswordCookie: vi.fn(async () => ({ success: true })),
  setUserCookie: vi.fn(async () => ({ success: true })),
  deleteSessionCookie: vi.fn(async () => undefined),
}));

import {
  healthCheck,
  login,
  logout,
  redefinePassword,
} from "@/data-access/auth";
import * as session from "@/data-access/session";
import { cacheTags } from "@/lib/constants/cache-tags";

describe("data-access/auth", () => {
  beforeEach(() => {
    process.env.BACKEND_URL = "http://127.0.0.1:4010";
    revalidateTagMock.mockClear();
  });

  it("retorna sucesso no login quando API responde 200", async () => {
    const result = await login({
      email: "developer@teste.com",
      password: "senha-forte",
    });

    expect(result.success).toBe(true);

    if (!result.success) {
      throw new Error("Expected success result");
    }

    expect(result.data.mustChangePassword).toBe(false);
    expect(session.setSessionCookie).toHaveBeenCalledOnce();
    expect(session.setUserRolesCookie).toHaveBeenCalledOnce();
  });

  it("retorna falha no login quando API responde 400", async () => {
    server.use(
      http.post("*/auth/login", () => {
        return HttpResponse.json(
          { message: "Credenciais inválidas" },
          { status: 400 },
        );
      }),
    );

    const result = await login({
      email: "error400@teste.com",
      password: "senha-invalida",
    });

    expect(result).toEqual({
      success: false,
      message: "Credenciais inválidas",
    });
  });

  it("retorna falha no login quando API responde 500", async () => {
    server.use(
      http.post("*/auth/login", () => {
        return HttpResponse.json({ message: "Falha interna" }, { status: 500 });
      }),
    );

    const result = await login({
      email: "error500@teste.com",
      password: "senha-invalida",
    });

    expect(result).toEqual({
      success: false,
      message: "Falha interna",
    });
  });

  it("define cookie de troca de senha quando mustChangePassword for true", async () => {
    server.use(
      http.post("*/auth/login", () => {
        return HttpResponse.json({
          accessToken: "access-token-test",
          refreshToken: "refresh-token-test",
          user: {
            id: "usr-2",
            name: "Coordinator User",
            socialName: null,
            email: "coordinator@teste.com",
            roles: ["COORDINATOR"],
            mustChangePassword: true,
          },
        });
      }),
    );

    const result = await login({
      email: "coordinator@teste.com",
      password: "senha-forte",
    });

    expect(result.success).toBe(true);
    expect(session.setResetPasswordCookie).toHaveBeenCalledWith(true);
    expect(session.setUserCookie).toHaveBeenCalledWith({
      name: "Coordinator User",
      email: "coordinator@teste.com",
    });
  });

  it("retorna sucesso no redefinePassword para status 204", async () => {
    const result = await redefinePassword({ newPassword: "nova-senha" });

    expect(result).toEqual({
      success: true,
      data: {},
    });
  });

  it("retorna erro amigavel quando BACKEND_URL não está configurada", async () => {
    delete process.env.BACKEND_URL;

    const result = await healthCheck();

    expect(result).toEqual({
      success: false,
      message: "Backend URL não configurada",
    });
  });

  it("executa logout limpando sessão e revalidando tags de cache", async () => {
    const result = await logout();

    expect(result.success).toBe(true);
    expect(session.deleteSessionCookie).toHaveBeenCalledOnce();
    expect(revalidateTagMock).toHaveBeenCalledWith(
      cacheTags.auth.sessions,
      "max",
    );
    expect(revalidateTagMock).toHaveBeenCalledWith(cacheTags.profile.me, "max");
  });
});
