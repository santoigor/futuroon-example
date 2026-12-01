import { expect, test } from "@playwright/test";

test("redireciona para login quando acessa rota protegida sem sessão", async ({
  page,
}) => {
  await page.goto("/painel/developer/system");

  await expect(page).toHaveURL(/\/login/);
});

test("exibe erro ao tentar login com credenciais inválidas", async ({
  page,
}) => {
  await page.goto("/login");

  await page.getByTestId("login-email").fill("error400@teste.com");
  await page.getByTestId("login-password").fill("senha-invalida");
  await page.getByTestId("login-submit").click();

  await expect(page.getByTestId("login-error")).toContainText(
    "Credenciais inválidas",
  );
  await expect(page).toHaveURL(/\/login/);
});

test("realiza login e redireciona para painel por papel", async ({ page }) => {
  await page.goto("/login");

  await page.getByTestId("login-email").fill("developer@teste.com");
  await page.getByTestId("login-password").fill("senha-forte-developer");
  await page.getByTestId("login-submit").click();

  await expect(page).toHaveURL(/\/painel\/developer\/system/);
  await expect(
    page.getByRole("heading", {
      name: "Runtime",
    }),
  ).toBeVisible();
});
