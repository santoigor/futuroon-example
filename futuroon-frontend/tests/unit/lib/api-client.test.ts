import { HttpResponse, http } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, api } from "@/lib/api-client";
import { server } from "../../mocks/server";

vi.mock("@/data-access/session", () => ({
  getSessionToken: vi.fn(async () => "session-token-test"),
}));

describe("lib/api-client", () => {
  beforeEach(() => {
    process.env.BACKEND_URL = "http://127.0.0.1:4010";
    process.env.X_API_KEY = "api-key-test";
  });

  it("retorna payload em chamadas GET com status 200", async () => {
    server.use(
      http.get("*/students", () => {
        return HttpResponse.json({ data: [{ id: "st-1" }] });
      }),
    );

    const response = await api.get<{ data: Array<{ id: string }> }>(
      "/students",
    );

    expect(response.data[0].id).toBe("st-1");
  });

  it("lança ApiError com mensagem da API quando status 400", async () => {
    server.use(
      http.get("*/students", () => {
        return HttpResponse.json(
          {
            message: "Filtro inválido",
            errors: { page: ["must be positive"] },
          },
          { status: 400 },
        );
      }),
    );

    await expect(api.get("/students")).rejects.toMatchObject({
      message: "Filtro inválido",
      errors: { page: ["must be positive"] },
    });
  });

  it("normaliza mensagem para fallback quando API retorna erro sem message", async () => {
    server.use(
      http.get("*/students", () => {
        return HttpResponse.json({}, { status: 500 });
      }),
    );

    await expect(api.get("/students")).rejects.toThrowError(ApiError);
    await expect(api.get("/students")).rejects.toMatchObject({
      message: "Erro na comunicação",
    });
  });

  it("retorna objeto vazio para respostas 204", async () => {
    server.use(
      http.delete("*/students/st-1", () => {
        return new HttpResponse(null, { status: 204 });
      }),
    );

    const response = await api.delete<Record<string, never>>("/students/st-1");

    expect(response).toEqual({});
  });
});
