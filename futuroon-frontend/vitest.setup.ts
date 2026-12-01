import { afterAll, afterEach, beforeAll } from "vitest";
import { server } from "./tests/mocks/server";

process.env.BACKEND_URL ??= "http://127.0.0.1:4010";
process.env.SESSION_SECRET ??= "session-secret-local-tests";

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
