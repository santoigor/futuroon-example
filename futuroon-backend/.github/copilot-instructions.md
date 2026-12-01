# 🤖 AI Development Guide - FutureOn API

This document serves as the master guide for Artificial Intelligences (Cursor, Copilot, Windsurf, etc.) when developing new features in this project.

## 1. 🏰 Architecture Overview

The project strictly follows **Clean Architecture** with a modular organization ("Screaming Architecture").
Each folder under `src/modules/<feature>` is a self-contained unit.

### 🚫 Non-negotiable Rules

1. **Core depends on nothing:** The `core` folder must **NEVER** import NestJS (`@nestjs/*`), Prisma, Express or infrastructure libraries.

- _Exception:_ `@nestjs/common` only for `@Injectable()` in Services (although purists avoid this, we accept it for NestJS pragmatism).

2. **Dependency mapping:** `API -> Core <- Infra`. The Controller calls the Service. The Service calls the Port (Interface). Infra implements the Port.
3. **Snake case for filenames:** `my-cool-file.ts`.
4. **PascalCase for classes:** `MyCoolFile`.
5. **Service agnosticism (isolation):** A Service should primarily interact with its own repository. Do not create complex cross-domain dependencies inside a Service.
   - **Single Responsibility:** A service must only handle its own entity.
   - **No Cross-Repo Calls:** Never inject `IUserRepository` into `CreateAddressService`.
   - **Orchestration:** The **Controller** is the orchestrator, but **Business Logic** (loops, complex conditionals, data synchronization strategies) belongs in **Application Services**.
   - If a logic involves synchronizing multiple entities (e.g., sync contacts list), create a specific Service for that (e.g., `SyncContactsService`) and call it from the Controller. **Do not write loops or complex logic in the Controller.**
   - _Example:_ Creating Student + Contacts + Documents:
     1. Controller calls `CreateAddressService` (returns addressId).
     2. Controller calls `CreateContactService` (returns contactIds).
     3. Controller calls `CreateDocumentService` (returns docId).
     4. Controller calls `CreateStudentService` (passing all IDs).
     5. All wrapped in `transactionManager.run()`.

---

## 2. 🧩 Component Pattern

When creating a new feature, you must create the following files in the correct structure.

### A. Core (Domain and Application Layer)

1. **Entity (`core/domain/*.entity.ts`):** A simple POJO class. It may contain logic methods (e.g., `isValid()`).
2. **Port (`core/ports/*.port.ts`):** Contract for the Repository.

- **Preference:** Use `abstract class` instead of `interface` to simplify dependency injection without string tokens.
- _Example:_ `export abstract class IUserRepository { ... }`

3. **Service (`core/application/*.service.ts`):** Contains business rules.

- Should validate inputs, apply rules and call repositories (Ports).
- **Orchestration:** If multiple services are required (e.g., create address and user), the Controller should orchestrate them, keeping services decoupled.
- SHOULD NOT return API DTOs directly if possible (return Entities or Domain Objects); let the Controller format the response.

### B. Infra (Infrastructure Layer)

1. **Adapter (`infra/database/prisma-*-repository.adapter.ts`):** Concrete implementation of the Port using Prisma.

- **Transactions:** The Adapter must use `this.client` (computed property) instead of `this.prisma` to ensure it participates in transactions started by the Controller.
- Map Prisma raw data to the Domain Entity before returning.

2. **Module (`infra/*.module.ts`):** NestJS module wiring.

- Wire the provider: `provide: IUserRepository, useClass: PrismaUserRepository`.

### C. API (Presentation Layer)

1. **DTOs (`api/dtos/*.dto.ts`):** Classes with validation (`class-validator`) and documented properties (`@ApiProperty`) including clear error messages for validators and practical examples in `@ApiProperty` docs.
2. **Controller (`api/*.controller.ts`):** Receives HTTP, validates DTO, calls Service, maps response to output DTO.

- **Transactions (Atomicity):** Controllers performing write operations (create/update/delete) — especially across multiple entities — **MUST** wrap service calls within `this.transactionManager.run(...)` to ensure automatic rollback on errors.

---

## 3. 📝 Step-by-step to Implement a Feature (Thinking Process)

When the user asks "Create a CRUD for X", follow this flow:

### Step 1: Understand the Domain

- What is the entity? What are its fields?
- Create or update `schema.prisma` first if it involves the database.

### Step 2: Define the Core (Contracts and Domain)

1. Create the **Entity** under `src/modules/<mod>/core/domain`.
2. Create the **Port (Abstract Class)** under `src/modules/<mod>/core/ports`. Define the necessary methods (`create`, `findById`, etc.).

### Step 3: Implement Infra (Adapter)

1. Create the **Adapter** under `src/modules/<mod>/infra/database`. Implement the abstract class using `PrismaService`.
2. Ensure the adapter maps Prisma results to the Domain Entity.

### Step 4: Implement Application (Service)

1. Create the **Service** under `src/modules/<mod>/core/application`.
2. Inject the repository in the constructor.
3. If you use an `abstract class` for the port, injection is direct: `constructor(private repo: IRepository)`.
4. If you use an `interface`, use `@Inject('IRepository')`.
5. Add unit tests for the **Service** in `src/modules/<mod>/core/application`.

### Step 5: Expose the API (Controller)

1. Create Request and Response **DTOs**. Use `zod` or `class-validator` following the project's convention (currently looks like `class-validator` with `class-transformer`).
2. Create the **Controller**.
   - Inject `ITransactionManager`.
   - Wrap write logic in `transactionManager.run()`.
   - Document with Swagger (`@ApiOperation`, `@ApiResponse`).
   - Add e2e tests for the controller routes in `test/<mod>`.

### Step 6: Wiring (Dependency Injection)

1. Open or create the module `*.module.ts` for the feature.
2. Add the Service to `providers`.
3. Add the provider pair `{ provide: IRepository, useClass: PrismaRepository }` to `providers`.
4. Add the Controller.

---

## 4. 🚨 Code Review Notes

1. **Keep Core clean:** In `health.module`, we observed Services returning API DTOs. **Avoid this**. Keep Core agnostic. Services should return plain data or domain entities; Controllers should map to `ApiResponseDTO`.
2. **Ports:** The project is migrating toward `abstract class` as repository interfaces.

- ❌ Old: `interface IRepo` + `@Inject('IRepo')`.
- ✅ New/Recommended: `abstract class IRepo` + direct type-based injection.

---

## 5. Ideal Code Example

### Port (Abstract Class)

```typescript
// src/components/core/ports/component-repository.port.ts
import { Component } from '../domain/component.entity';

export abstract class IComponentRepository {
  abstract create(component: Component): Promise<Component>;
}
```

### Adapter

```typescript
// src/components/infra/database/prisma-component-repository.adapter.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import { IComponentRepository } from '../../core/ports/component-repository.port';
import { Component } from '../../core/domain/component.entity';

@Injectable()
export class PrismaComponentRepository implements IComponentRepository {
  constructor(private prisma: PrismaService) {}

  // Context-aware Client
  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  async create(component: Component): Promise<Component> {
    // USE THIS.CLIENT, NOT THIS.PRISMA
    const raw = await this.client.component.create({
      data: {
        /* ... */
      },
    });
    return new Component(raw); // Simple mapper
  }
}
```

### Module Wiring

```typescript
// src/components/infra/components.module.ts
@Module({
  controllers: [ComponentsController],
  providers: [
    CreateComponentService,
    {
      provide: IComponentRepository,
      useClass: PrismaComponentRepository,
    },
  ],
})
export class ComponentsModule {}
```

---

## 6. 🛠️ Linting & TypeScript Conventions

The project uses strict settings. Respect the following rules derived from `eslint.config.mjs` and `tsconfig.json`:

1. **Strict Null Checks:** Never assume a value exists. Handle `null` and `undefined` explicitly.
2. **Promises:** Use `await` or `.then()`/`.catch()`. Do not leave floating promises (rule: `no-floating-promises`).
3. **Typing:** Avoid `any`. Use explicit types and interfaces.
   - Config: `target: ES2023`, `module: nodenext`.
4. **Formatting:** Prettier is mandatory (`endOfLine: 'auto'`).

---

## 7. 🔐 Security Fundamentals for AI Agents

These rules are mandatory for any AI assistant operating in this repository.

### A. Sensitive Files (Hard Block)

1. **Never read, print, diff, summarize, or copy content from sensitive files**, including:

- `.env`
- `.env.production`
- `.env.*` (any environment file with secrets)
- private keys, certificates, token files, credential JSONs

2. **Never write secrets into repository files** (code, docs, examples, tests, scripts).
3. If a task appears to require secret access, instruct the user to provide values via platform secret managers (Render/CI) instead of source files.

### B. Secrets Handling

1. Treat all values that look like tokens/keys/passwords as sensitive.
2. Never echo secrets in terminal outputs, logs, PR descriptions, or generated docs.
3. When showing examples, always use placeholders (`<SECRET>`, `YOUR_TOKEN_HERE`).
4. Do not add real connection strings in tracked files.

### C. Production Safety

1. Prefer least privilege for credentials and service accounts.
2. Keep internal diagnostics protected (e.g., detailed readiness endpoints requiring auth).
3. Never disable security controls (auth, rate limits, validation, CORS, helmet) unless explicitly requested and justified.
4. Do not expose internal infrastructure details in public endpoints or docs.

### D. Data Protection & Logging

1. Avoid collecting or logging PII unless strictly required.
2. Redact sensitive fields in logs (`password`, `token`, `authorization`, `cookie`, `cpf`, etc.).
3. Do not create debug code that dumps request headers/body in production paths.

### E. Dependency & Supply Chain Hygiene

1. Prefer stable, maintained packages and minimal new dependencies.
2. Pin or respect lockfile versions; avoid unnecessary package churn.
3. If adding dependencies, ensure they are actually required by the feature.

### F. Safe Operational Behavior

1. Never run destructive commands without explicit user intent (`rm -rf`, reset/drop in DB, force pushes).
2. Never commit secrets, generated credentials, or private artifacts.
3. Prefer reversible changes and document operational impact when touching deployment/security configs.

### G. Secure-by-Default for Deploy (Neon + Render)

1. Use `DATABASE_URL` with pooling for runtime, and `DIRECT_URL` for migrations when needed.
2. Keep all secrets in Render environment variables / secret manager.
3. Enforce HTTPS-only exposure at the platform edge.
4. Keep health strategy split:

- Public: `/health`, `/health/live`
- Protected/internal: `/health/ready`

---

Note: Responses should be in pt-br (Brazilian Portuguese).
