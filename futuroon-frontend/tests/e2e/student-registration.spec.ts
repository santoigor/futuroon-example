import { expect, test } from "@playwright/test";

test("coordenador conclui cadastro interno de aluno e vincula em turma", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByTestId("login-email").fill("coordinator@teste.com");
  await page.getByTestId("login-password").fill("senha-forte");
  await page.getByTestId("login-submit").click();
  await expect(page).toHaveURL(/\/painel/);

  await page.goto("/painel/coordenador/aluno/cadastro");
  await expect(
    page.getByRole("heading", { name: "Cadastrar Aluno" }),
  ).toBeVisible();

  await page.getByLabel("Nome Completo *").fill("Ana Clara Santos");
  await page.getByLabel("CPF *").fill("12345678901");
  await page.getByLabel("Email *").fill("ana.clara@teste.com");
  await page.getByLabel("Telefone *").fill("21999999999");
  await page.getByLabel("Data de Nascimento *").fill("1998-05-12");

  await page.getByRole("combobox").nth(0).click();
  await page.getByRole("option", { name: "Feminino" }).click();
  await page.getByRole("combobox").nth(1).click();
  await page.getByRole("option", { name: "Heterossexual" }).click();
  await page.getByRole("combobox").nth(2).click();
  await page.getByRole("option", { name: "Branca" }).click();
  await page.getByRole("combobox").nth(3).click();
  await page.getByRole("option", { name: "Ensino Medio" }).click();
  await page.getByRole("combobox").nth(4).click();
  await page.getByRole("option", { name: "Programacao" }).click();

  await page.getByRole("button", { name: "Próximo" }).click();

  await page.getByLabel("CEP *").fill("00000000");
  await page.getByLabel("Rua *").fill("Rua das Flores");
  await page.getByLabel("Número *").fill("100");
  await page.getByLabel("Bairro *").fill("Centro");
  await page.getByLabel("Cidade *").fill("Niteroi");

  await page.getByRole("combobox").nth(0).click();
  await page.getByRole("option", { name: "Rio de Janeiro" }).click();

  await page.getByRole("button", { name: "Próximo" }).click();

  await page.locator('input[name="contactName"]').fill("Contato Emergencia");
  await page.locator('input[name="contactPhone"]').fill("21988887777");
  await page.locator('input[name="contactRelationship"]').fill("Tia");

  await page.getByRole("button", { name: "Próximo" }).click();
  await page.getByRole("button", { name: "Próximo" }).click();

  await page.getByRole("button", { name: "Finalizar Cadastro" }).click();

  await page.getByRole("combobox").nth(0).click();
  await page.getByRole("option", { name: "TURMA-001" }).click();

  await page.getByRole("button", { name: "Vincular à turma" }).click();
  await expect(page).toHaveURL(/\/painel\/coordenador\/aluno/);
});
