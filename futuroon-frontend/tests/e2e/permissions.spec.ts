import { expect, type Page, test } from "@playwright/test";

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByTestId("login-email").fill(email);
  await page.getByTestId("login-password").fill(password);
  await page.getByTestId("login-submit").click();
}

test("coordenador sem permissão em rota admin é redirecionado para /painel", async ({
  page,
}) => {
  await login(page, "coordinator@teste.com", "senha-forte");
  await expect(page).toHaveURL(/\/painel/);

  await page.goto("/painel/admin/sessoes");
  await expect(page).not.toHaveURL(/\/painel\/admin\/sessoes/);
  await expect(page).toHaveURL(/\/painel\/coordenador/);
});

test("developer sem permissão em rota admin é redirecionado para /login", async ({
  page,
}) => {
  await login(page, "developer@teste.com", "senha-forte");
  await expect(page).toHaveURL(/\/painel\/developer\/system/);

  await page.goto("/painel/admin/sessoes");
  await expect(page).not.toHaveURL(/\/painel\/admin\/sessoes/);
  await expect(page).toHaveURL(/\/painel\/developer\/system/);
});
