# 🏛️ Arquitetura do Projeto

A api do FuturoOn segue os princípios da **Clean Architecture** (Arquitetura Limpa) combinada com conceitos de **DDD (Domain-Driven Design)**. O objetivo principal é isolar a regra de negócio (Core) de detalhes de implementação como banco de dados, frameworks web e bibliotecas externas.

Isso nos permite:

1.  **Testabilidade:** Testar a regra de negócio sem precisar subir um banco de dados.
2.  **Manutenibilidade:** Trocar o banco ou o framework web com impacto mínimo no negócio.
3.  **Organização:** Saber exatamente onde cada arquivo deve ficar.

---

## 📂 Estrutura de Pastas (Modular)

O projeto é organizado em **Módulos por Feature**. Cada pasta dentro de `src/modules` representa um domínio da aplicação (ex: `users`, `sales`, `health`).

Dentro de cada módulo, seguimos estritamente a divisão em 3 camadas:

```text
src/modules/<feature>/
├── 🌐 api/                  # Camada de Entrada (Interface Externa)
│   ├── dtos/                # Objetos de Transferência de Dados (Validação)
│   └── <feature>.controller.ts
│
├── 🧠 core/                 # O Coração da Aplicação (Regras de Negócio)
│   ├── domain/              # Entidades e Lógica Pura do Domínio
│   ├── ports/               # Interfaces (Contratos) para o mundo externo
│   └── application/         # Services (Casos de Uso / Orquestração)
│
└── 🔌 infra/                # Detalhes de Implementação (O "Como" faz)
    ├── database/            # Implementação dos Repositórios (Prisma)
    ├── adapters/            # Integrações externas (Email, Storage)
    └── <feature>.module.ts  # Configuração de Injeção de Dependência

```

---

## 🔍 Detalhes das Camadas

### 1. 🌐 API (Presentation Layer)

**Responsabilidade:** Receber requisições HTTP, validar dados de entrada e retornar respostas.

- **O que contém:** Controllers, DTOs (Data Transfer Objects), Decorators do Swagger.
- **Regra de Ouro:** **NUNCA** coloque regra de negócio aqui. O Controller deve apenas chamar o Service e devolver o resultado.

### 2. 🧠 Core (Business Layer)

Esta camada deve ser agnóstica a framework. Teoricamente, o código aqui deveria funcionar mesmo se mudássemos do NestJS para outro framework.

- **Domain:** Contém as **Entidades**. São classes TypeScript puras que representam os objetos do negócio (ex: `User`, `Order`). Elas podem conter métodos de lógica interna (ex: `user.isActive()`).
- **Application (Services):** Contém os **Casos de Uso**. É onde a mágica acontece. O Service recebe um input, aplica regras, chama repositórios (através de interfaces/ports) e retorna um output.
- **Ports:** Contém **Interfaces**. Define _o que_ a aplicação precisa (ex: `IUserRepository` diz que precisamos de um método `save`), mas não _como_ isso é feito.

### 3. 🔌 Infra (Infrastructure Layer)

**Responsabilidade:** Implementar as interfaces definidas na camada Core e conectar com o mundo real.

- **O que contém:**
- **Database Adapters:** Classes que implementam os Repositórios usando Prisma/SQL.
- **Modules:** Onde o NestJS faz a "cola" (Injeção de Dependência), dizendo: _"Quando alguém pedir `IUserRepository`, entregue `PrismaUserRepository`"_.

---

## 🔄 Fluxo de Dados (Request Lifecycle)

1. **Request:** O cliente envia um JSON para `POST /users`.
2. **API:** O `UserController` recebe, valida o JSON usando o `CreateUserDTO`.
3. **Core (App):** O Controller chama `UserService.execute()`.
4. **Core (Logic):** O Service aplica regras (ex: verifica se e-mail já existe).
5. **Core (Port):** O Service chama `this.userRepo.save(user)`. Ele não sabe que é Prisma, ele só conhece a interface.
6. **Infra:** O `PrismaUserRepository` (que implementa a interface) traduz o objeto para o banco de dados real.
7. **Response:** O caminho inverso é feito até devolver a resposta ao cliente.

---

## 🛡️ Regras de Dependência

A regra mais importante da Clean Architecture é: **A dependência aponta sempre para dentro.**

- ✅ **API** depende de **Core**.
- ✅ **Infra** depende de **Core**.
- ❌ **Core** NUNCA deve depender de **API** ou **Infra**.
- ❌ O **Core** NUNCA deve importar nada do `@prisma/client` ou `express`.

---

## 🗂️ Shared Kernel (`src/shared`)

Código que é reutilizado por múltiplos módulos fica em `src/shared`.

- **Filters:** Tratamento global de erros.
- **Interceptors:** Logging, Transformação de dados.
- **Guards:** Autenticação e Autorização.
- **Env:** Configuração de variáveis de ambiente.

---

## 🚀 Como Criar Arquivos (CLI)

Para garantir que essa estrutura seja respeitada, utilize sempre os geradores:

```bash
# Cria a estrutura de pastas e o módulo
npm run make:feature -- NomeDaFeature

# Cria a lógica de negócio
npm run make:service -- NomeDoCasoDeUso --module feature

# Cria a persistência
npm run make:repository -- NomeDaEntidade --module feature

# Cria a rota
npm run make:controller -- NomeDoController --module feature
```
