# ⚡ CLI & Geradores de Código

**Objetivo:** Padronizar a arquitetura e acelerar o desenvolvimento eliminando tarefas repetitivas (boilerplate).

**Ferramenta:** [Hygen](http://www.hygen.io/)

---

## 🚀 Guia Rápido: Criando uma Feature Completa

Siga esta ordem para criar um novo módulo do zero.
_Exemplo: Módulo de Vendas (Sales) com uma entidade de Pedido (Order)._

### 1. Criar a Estrutura do Módulo

Cria as pastas, os arquivos `.gitkeep` e registra o módulo no `AppModule`.

```bash
npm run make:feature -- Sales

```

### 2. Criar Entidade e Repositório

Cria a Entidade, Interface (Port), Adaptador (Prisma) e injeta no Módulo.
_Nota: `--module` deve ser o nome da pasta criada no passo 1._

```bash
npm run make:repository -- Order --module sales

```

### 3. Criar Regra de Negócio (Service)

Cria o Service, Teste Unitário e injeta no Módulo.

```bash
npm run make:service -- CreateOrder --module sales --entity Sale
```

### 4. Criar API (Controller)

Cria o Controller, Teste E2E e injeta no Módulo.

```bash
npm run make:controller -- CreateOrder --module sales --entity Sale
```

---

## 📚 Referência de Comandos

Obrigatório usar `--` antes dos argumentos para passar pelo NPM.

### `make:feature`

Cria a fundação de um novo domínio na aplicação.

- **Uso:** `npm run make:feature -- <NomeFeature>`
- **O que faz:**
- Cria estrutura de pastas (`api`, `core`, `infra`).
- Cria `src/modules/<feature>/infra/<feature>.module.ts`.
- Adiciona o módulo nos `imports` do `src/app.module.ts`.

### `make:repository`

Cria a camada de persistência de dados.

- **Uso:** `npm run make:repository -- <NomeEntidade> --module <PastaModule>`
- **O que faz:**
- Cria `core/domain/<entity>.entity.ts`.
- Cria `core/ports/<entity>-repository.port.ts`.
- Cria `infra/database/prisma-<entity>-repository.adapter.ts`.
- Registra o Provider no Módulo (usando token de injeção `'IRepository'`).

### `make:service`

Cria a camada de aplicação (Casos de Uso).

- **Uso:** `npm run make:service -- <NomeUseCase> --module <PastaModule>`
- **O que faz:**
- Cria `core/application/<usecase>.service.ts`.
- Cria `core/application/<usecase>.service.spec.ts` (Teste Unitário).
- Registra o Service nos `providers` do Módulo.

### `make:controller`

Cria a camada de entrada (HTTP).

- **Uso:** `npm run make:controller -- <NomeController> --module <PastaModule>`
- **O que faz:**
- Cria `api/<controller>.controller.ts`.
- Cria `test/<feature>/<controller>.e2e-spec.ts` (Teste E2E).
- Registra o Controller nos `controllers` do Módulo.

---

## ⚠️ Convenções e Dicas

1. **Nomes Compostos:**

- Use **PascalCase** nos argumentos (ex: `UserAccount`, `CreateUser`).
- O gerador converte automaticamente para **kebab-case** nos arquivos (`user-account.entity.ts`) e nomes de classe corretos.

2. **Módulo:**

- O argumento `--module` deve ser sempre o nome da pasta em `src/modules` (geralmente minúsculo).

3. **Erro de "Module not found":**

- Se você criar um Service/Controller antes de criar a Feature, o script falhará pois não encontrará o arquivo `.module.ts` para injetar as dependências. Siga sempre a ordem: **Feature -> O resto**.
