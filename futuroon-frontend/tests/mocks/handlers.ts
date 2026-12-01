import { HttpResponse, http } from "msw";

export const loginSuccessResponse: LoginResponse = {
  accessToken: "access-token-test",
  refreshToken: "refresh-token-test",
  user: {
    id: "usr-1",
    name: "Dev User",
    socialName: "Dev User",
    email: "developer@teste.com",
    roles: ["DEVELOPER"] as unknown as LoginResponse["user"]["roles"],
    mustChangePassword: false,
  },
};

const loginCoordinatorResponse: LoginResponse = {
  accessToken: "access-token-coordinator",
  refreshToken: "refresh-token-coordinator",
  user: {
    id: "usr-2",
    name: "Coordinator User",
    socialName: "Coordinator User",
    email: "coordinator@teste.com",
    roles: ["COORDINATOR"] as unknown as LoginResponse["user"]["roles"],
    mustChangePassword: false,
  },
};

const loginMustChangePasswordResponse: LoginResponse = {
  accessToken: "access-token-reset",
  refreshToken: "refresh-token-reset",
  user: {
    id: "usr-3",
    name: "Reset User",
    socialName: "Reset User",
    email: "reset@teste.com",
    roles: ["COORDINATOR"] as unknown as LoginResponse["user"]["roles"],
    mustChangePassword: true,
  },
};

export const handlers = [
  http.get("*/developer/health", () => {
    return HttpResponse.json({
      status: "ok",
      database: { status: "up" },
      redis: { status: "up" },
      storage: { status: "up" },
      info: {
        database: { status: "up" },
        redis: { status: "up" },
        storage: { status: "up" },
      },
    });
  }),

  http.get("http://127.0.0.1:4010/health", () => {
    return HttpResponse.json({ ok: true });
  }),

  http.post("*/auth/login", async ({ request }) => {
    let body: {
      email?: string;
      password?: string;
    } = {};

    try {
      body = (await request.json()) as {
        email?: string;
        password?: string;
      };
    } catch {
      body = {};
    }

    if (body.email === "error400@teste.com") {
      return HttpResponse.json(
        { message: "Credenciais inválidas" },
        { status: 400 },
      );
    }

    if (body.email === "error500@teste.com") {
      return HttpResponse.json({ message: "Falha interna" }, { status: 500 });
    }

    if (body.email === "coordinator@teste.com") {
      return HttpResponse.json(loginCoordinatorResponse);
    }

    if (body.email === "reset@teste.com") {
      return HttpResponse.json(loginMustChangePasswordResponse);
    }

    return HttpResponse.json(loginSuccessResponse);
  }),

  http.post("*/auth/redefine-password", async ({ request }) => {
    const body = (await request.json()) as { newPassword?: string };

    if (!body.newPassword) {
      return HttpResponse.json(
        { message: "Senha obrigatória" },
        { status: 400 },
      );
    }

    if (body.newPassword === "error500") {
      return HttpResponse.json(
        { message: "Falha ao redefinir" },
        { status: 500 },
      );
    }

    return new HttpResponse(null, { status: 204 });
  }),

  http.get("*/developer/system", () => {
    return HttpResponse.json({
      version: "1.0.0-test",
      environment: "test",
      uptime: "12m",
      nodeVersion: process.version,
      platform: process.platform,
    });
  }),

  http.get("*/users/lookups/gender-identities", () => {
    return HttpResponse.json([
      { id: 1, name: "Feminino" },
      { id: 2, name: "Masculino" },
    ]);
  }),

  http.get("*/users/lookups/ethnic-racial", () => {
    return HttpResponse.json([
      { id: 1, name: "Branca" },
      { id: 2, name: "Preta" },
    ]);
  }),

  http.post("*/users/volunteers/public", () => {
    return HttpResponse.json(
      { id: "vol-1", protocol: "VOL-001" },
      { status: 201 },
    );
  }),

  http.get("*/users/lookups/sexual-orientations", () => {
    return HttpResponse.json([
      { id: 1, name: "Heterossexual" },
      { id: 2, name: "Bissexual" },
    ]);
  }),

  http.get("*/users/lookups/educational-levels", () => {
    return HttpResponse.json([
      { id: 1, level: "Ensino Medio" },
      { id: 2, level: "Ensino Superior" },
    ]);
  }),

  http.get("*/courses/lookup", () => {
    return HttpResponse.json([{ id: 1, name: "Programacao" }]);
  }),

  http.post("*/courses", async ({ request }) => {
    const body = (await request.json()) as { name?: string; tagIds?: number[] };

    if (!body?.name) {
      return HttpResponse.json(
        { message: "Nome do curso obrigatório" },
        { status: 400 },
      );
    }

    // Return a created course dto
    return HttpResponse.json({ id: 99, name: body.name }, { status: 201 });
  }),

  http.get("*/classes", () => {
    return HttpResponse.json({
      data: [
        {
          id: "class-1",
          code: "TURMA-001",
          status: "EM_ANDAMENTO",
          syllabusId: "Ementa Base",
          startDate: "2026-01-10",
          endDate: "2026-06-10",
          startTime: "19:00",
          endTime: "21:00",
          daysOfWeek: [2, 4],
        },
      ],
      page: 1,
      pageSize: 10,
      total: 1,
      totalPages: 1,
    });
  }),

  http.post("*/students/enroll", () => {
    return HttpResponse.json({ id: "student-1" }, { status: 201 });
  }),

  http.post("*/classes/class-1/enroll", () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.get("https://viacep.com.br/ws/*/json/", () => {
    return HttpResponse.json({
      logradouro: "Rua das Flores",
      bairro: "Centro",
      localidade: "Niteroi",
      uf: "RJ",
      cep: "00000-000",
      ibge: "",
      gia: "",
      ddd: "21",
      siafi: "",
    });
  }),
];
