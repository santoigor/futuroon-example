# 🧪 Guia de Testes

A qualidade do software no projeto FuturoOn backend é garantida através de uma estratégia de testes automatizados dividida em duas camadas principais: **Testes Unitários** e **Testes de Ponta a Ponta (E2E)**.

Utilizamos o framework [Jest](https://jestjs.io/) (padrão do NestJS) para execução e asserções.

---

## 🏃 Como Rodar os Testes

No terminal, você pode executar os seguintes comandos:

| Comando              | Descrição                                                               |
| :------------------- | :---------------------------------------------------------------------- |
| `npm run test`       | Executa todos os testes unitários (`.spec.ts`).                         |
| `npm run test:watch` | Roda os unitários em modo observador (re-executa ao salvar).            |
| `npm run test:e2e`   | Executa os testes de integração/API (`.e2e-spec.ts`).                   |
| `npm run test:cov`   | Gera um relatório de cobertura de código (quais linhas foram testadas). |

> 💡 **Dica:** Na esteira de CI (GitHub Actions), rodamos `npm run test` e `npm run test:e2e` obrigatoriamente antes de qualquer deploy.

---

## 🧩 1. Testes Unitários (`.spec.ts`)

**Objetivo:** Testar a lógica de negócio isolada, focando principalmente nos **Services** (`core/application`).

**Regras de Ouro:**

1.  **Isolamento Total:** O teste unitário NUNCA deve tocar no banco de dados, rede ou sistema de arquivos.
2.  **Mocks:** Todas as dependências externas (Repositórios, Gateways) devem ser simuladas (Mockadas).
3.  **Performance:** Devem rodar em milissegundos.

### Estrutura do Teste (Padrão AAA)

Sempre organize o código do teste em 3 etapas:

1.  **Arrange (Preparar):** Configura os dados e os mocks.
2.  **Act (Agir):** Executa o método que está sendo testado.
3.  **Assert (Verificar):** Confere se o resultado é o esperado.

### Exemplo Prático (UserService)

```typescript
// user.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { IUserRepository } from '../../ports/user-repository.port';

// 1. Criamos um Mock do Repositório
const mockUserRepository = {
  save: jest.fn(),
  findByEmail: jest.fn(),
};

describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        // Injetamos o Mock no lugar da interface real
        { provide: 'IUserRepository', useValue: mockUserRepository },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    jest.clearAllMocks(); // Limpa contadores dos mocks
  });

  it('should create a user successfully', async () => {
    // ARRANGE
    const input = { email: 'test@email.com', name: 'Test' };
    mockUserRepository.findByEmail.mockResolvedValue(null); // Simula que não existe
    mockUserRepository.save.mockResolvedValue({ id: '1', ...input });

    // ACT
    const result = await service.execute(input);

    // ASSERT
    expect(result).toHaveProperty('id');
    expect(mockUserRepository.save).toHaveBeenCalledTimes(1);
  });
});
```

---

## 🚦 2. Testes E2E (`.e2e-spec.ts`)

**Objetivo:** Testar a rota da API, validação de entrada (DTOs), códigos HTTP e retorno JSON, simulando uma requisição real via Supertest.

**Estratégia:**

- Focamos nos **Controllers** (`api/`).
- Usamos `overrideProvider` para substituir a conexão real com o banco de dados por Mocks. Isso permite rodar testes E2E na CI sem precisar subir um container do Postgres.

### Exemplo Prático (HealthController)

```typescript
// health.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { HealthModule } from '../../src/modules/health/infra/health.module';

describe('Health (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [HealthModule],
    })
      // Exemplo de override se houvesse banco de dados:
      // .overrideProvider(PrismaService)
      // .useValue(mockPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/GET health', () => {
    const httpServer = app.getHttpServer() as Server;

    return request(httpServer)
      .get('/health')
      .expect(200) // Verifica Status Code
      .expect((res) => {
        // Verifica corpo da resposta
        expect(res.body.status).toBe('ok');
        expect(res.body.database).toBe('up');
        expect(res.body.timestamp).toEqual(expect.any(String));
      });
  });
});
```

---

## 🛠️ Melhores Práticas

1. **Nomes Descritivos:** O nome do teste (`it('should...')`) deve descrever claramente o que está acontecendo e qual o resultado esperado.

- _Ruim:_ `it('test error')`
- _Bom:_ `it('should throw BadRequestException if password is too short')`

2. **Mock Data:** Evite criar objetos gigantes. Mocke apenas os campos que o teste usa.
3. **Limpeza:** Sempre use `jest.clearAllMocks()` no `beforeEach` para evitar que um teste interfira na contagem de chamadas do outro.
4. **Cobertura:** Não busque 100% de cobertura cegamente. Busque cobrir 100% dos fluxos de regras de negócio críticas.
