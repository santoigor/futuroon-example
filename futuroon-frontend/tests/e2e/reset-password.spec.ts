import { expect, test } from "@playwright/test";

test("usuário com troca obrigatória de senha é forçado para /painel/reset-senha", async ({
  page,
}) => {
  await page.goto("/login");

  await page.getByTestId("login-email").fill("reset@teste.com");
  await page.getByTestId("login-password").fill("senha-forte");
  await page.getByTestId("login-submit").click();

  await expect(page).toHaveURL(/\/painel\/reset-senha/);
  await expect(
    page.getByRole("heading", { name: "Redefinir Senha" }),
  ).toBeVisible();
});

test("mostra erro de validação quando confirmação de senha é diferente", async ({
  page,
}) => {
  await page.goto("/login");

  await page.getByTestId("login-email").fill("reset@teste.com");
  await page.getByTestId("login-password").fill("senha-forte");
  await page.getByTestId("login-submit").click();

  await expect(page).toHaveURL(/\/painel\/reset-senha/);

  await page.getByTestId("reset-password-new").fill("abcdef");
  await page.getByTestId("reset-password-confirm").fill("abcdeg");
  await page.getByTestId("reset-password-submit").click();

  await expect(page.getByText("As senhas não coincidem")).toBeVisible();
});
