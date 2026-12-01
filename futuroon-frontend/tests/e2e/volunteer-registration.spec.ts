import { expect, test } from "@playwright/test";

test("cadastro de voluntário externo exibe validações na etapa 1", async ({
  page,
}) => {
  await page.goto("/cadastro/voluntario");

  await expect(page.getByText("Cadastro de Voluntario")).toBeVisible();
  await page.getByRole("button", { name: "Proxima" }).click();

  await expect(
    page.getByText("Nome deve ter pelo menos 3 caracteres"),
  ).toBeVisible();
  await expect(page.getByText("Email invalido")).toBeVisible();
});

test("cadastro de voluntário externo conclui fluxo com sucesso", async ({
  page,
}) => {
  await page.goto("/cadastro/voluntario");

  await page.getByLabel("Nome").fill("Maria Souza");
  await page.getByLabel("Email").fill("maria.souza@teste.com");
  await page.getByLabel("Telefone").fill("21999999999");
  await page.getByLabel("Data de Nascimento").fill("1992-04-14");
  await page.getByLabel("CPF").fill("12345678901");

  await page.getByRole("combobox").nth(0).click();
  await page.getByRole("option", { name: "Feminino" }).click();

  await page.getByRole("combobox").nth(1).click();
  await page.getByRole("option", { name: "Branca" }).click();

  await page.getByRole("button", { name: "Proxima" }).click();

  await page.getByLabel("Rua").fill("Rua das Flores");
  await page.getByLabel("Numero").fill("100");
  await page.getByLabel("Bairro").fill("Centro");
  await page.getByLabel("Cidade").fill("Niteroi");
  await page.getByLabel("Estado").fill("RJ");
  await page.getByLabel("CEP").fill("00000-000");

  await page.getByRole("button", { name: "Proxima" }).click();

  await page.getByLabel("Area de Interesse").fill("Apoio pedagogico");
  await page
    .getByLabel("Motivacao")
    .fill("Quero contribuir com a educacao da comunidade.");
  await page
    .getByLabel("Habilidades")
    .fill("Comunicacao, organizacao e trabalho em equipe.");
  await page
    .getByLabel("Disponibilidade")
    .fill("Noites de terca e quinta-feira");
  await page
    .getByLabel("Como ficou sabendo de nos?")
    .fill("Indicacao de um amigo");

  await page.getByRole("button", { name: "Finalizar Cadastro" }).click();

  await expect(page).toHaveURL(/\/cadastro\/voluntario\/sucesso/);
  await expect(
    page.getByRole("heading", { name: "Cadastro enviado com sucesso" }),
  ).toBeVisible();
});
