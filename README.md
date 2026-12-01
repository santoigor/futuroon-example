# Futuroon — código-fonte de referência

Este repositório reúne o código da plataforma **Futuroon**, sistema de gestão educacional e de relatórios de impacto desenvolvido para a ONG Futuroon. Ele acompanha a monografia do trabalho de conclusão de curso e existe para que quem lê o texto possa inspecionar a implementação descrita nele.

Não é um ambiente de produção nem um repositório de desenvolvimento ativo: é um **snapshot**, sem histórico Git, publicado apenas para leitura.

## O que está aqui

Na prática o projeto vive em dois repositórios Git independentes, cada um com o seu próprio histórico, CI e devcontainer. Aqui eles aparecem lado a lado, em uma única árvore, para facilitar a navegação:

| Pasta                | Camada                              | Stack                                              | Porta |
| -------------------- | ----------------------------------- | -------------------------------------------------- | ----- |
| `futuroon-backend/`  | API REST e regras de negócio        | NestJS 11 · Prisma 7 · PostgreSQL · TypeScript 5   | 3333  |
| `futuroon-frontend/` | Interface web e camada de sessão    | Next.js 16 (App Router) · React 19 · Tailwind 4    | 3000  |

Cada pasta tem o seu próprio `README.md`, com instruções de instalação e a lista completa de scripts. Comece por eles se o seu interesse é rodar o projeto.

A documentação técnica mais detalhada está em [`futuroon-backend/docs/`](./futuroon-backend/docs/) — arquitetura, decisões registradas (ADR), estratégia de testes, segurança, hardening e deploy.

> Nota sobre caminhos: alguns documentos internos se referem às pastas como `futuroon/` (frontend) e `futuroon-backend/`, que são os nomes usados no ambiente de desenvolvimento. Neste snapshot elas foram renomeadas para `futuroon-frontend/` e `futuroon-backend/`.

## Como as duas partes conversam

O navegador nunca fala direto com a API. Toda requisição sai do servidor do Next.js, que chama o backend pela variável `BACKEND_URL`:

```
navegador  ──►  Next.js (Server Actions)  ──►  API NestJS  ──►  PostgreSQL
                      │                            │
                  cookie httpOnly              x-api-key, JWT
```

Essa escolha concentra no servidor o token de sessão (cookie `httpOnly`), a chave de API e as decisões de autorização de rota. O backend recebe do frontend os headers `x-user-agent` e `x-user-ip` para registrar a sessão e o dispositivo de quem fez login.

## Arquitetura em uma página

### Backend — Clean Architecture / DDD

Cada domínio vive em `src/modules/<feature>/` e se divide em três camadas, com a dependência sempre apontando para o centro (**API → Core ← Infra**):

- `api/` — controllers e DTOs. Valida a entrada, chama o caso de uso, monta a resposta. Zero regra de negócio.
- `core/` — o coração, sem dependência de framework: `domain/` (entidades), `ports/` (interfaces de repositório) e `application/` (casos de uso, um por arquivo).
- `infra/` — adaptadores Prisma que implementam os ports, e o módulo NestJS que faz a injeção de dependência.

São 9 módulos de domínio (`academic`, `admin-impact`, `auth`, `developer`, `health`, `instructor`, `permissions`, `students`, `users`), 28 modelos no schema Prisma e 19 migrations. Geradores Hygen (`npm run make:feature`, `make:service`, …) criam os arquivos de cada camada já registrados no módulo, para que a estrutura não se desfaça com o tempo.

Proteções aplicadas globalmente, não controller a controller: Helmet, CORS por lista de origens, middleware de `x-api-key`, `ValidationPipe` restritivo, rate limiting e um filtro de exceções único. Autenticação e papéis são declarados por controller via guards.

### Frontend — três camadas

Componentes nunca chamam `fetch` diretamente. O acesso a dados desce por:

1. `data-access/` — Server Actions. Capturam o erro e devolvem um resultado tipado; é onde a invalidação de cache acontece após cada mutação.
2. `services/` — mapeiam os endpoints da API e declaram a política de cache de cada leitura.
3. `lib/api-client.ts` — cliente HTTP único. Injeta autenticação a partir do cookie, repassa os headers de dispositivo e normaliza os erros.

A autorização de rotas fica centralizada em `src/proxy.ts`, que lê os cookies de sessão e aplica um mapa de permissões por caminho. As rotas do App Router estão em português (`/painel/coordenador/turmas`), espelhando o vocabulário usado pela ONG.

## Testes

A suíte é parte do argumento da monografia, então vale olhar:

- **Backend** — 106 testes unitários (`*.spec.ts`, ao lado do código que testam) e 28 de ponta a ponta (`test/**/*.e2e-spec.ts`). Os e2e sobem a aplicação com o `PrismaService` substituído por mocks, o que permite exercitar controllers, guards e pipes sem um Postgres real.
- **Frontend** — unitários em Vitest com MSW interceptando o HTTP, e e2e em Playwright contra um mock server local, com a aplicação rodando em modo produção.

Ambos os repositórios rodam lint → testes → e2e → build no CI antes de qualquer deploy, e usam hooks de pre-commit e pre-push para checagem de estilo, conventional commits e varredura de dependências.

## Rodando localmente

Pré-requisitos: Node.js 20 ou superior e Docker (opcional, para os devcontainers). Resumo — os detalhes estão nos READMEs de cada pasta.

```bash
# API
cd futuroon-backend
cp .env.example .env          # preencha as variáveis; nenhuma vem com valor
npm ci
docker compose -f .devcontainer/docker-compose.yml up -d db
npx prisma migrate dev        # cria o schema e gera o client
npm run start:dev             # http://localhost:3333 · docs em /docs

# Interface, em outro terminal
cd futuroon-frontend
cp .env.example .env.local    # aponte BACKEND_URL para a API
npm ci
npm run dev                   # http://localhost:3000
```

As variáveis obrigatórias do backend são validadas com Zod na inicialização: se faltar alguma, a aplicação não sobe e informa qual é.

## Sobre segredos

Se você for executar o projeto, gere os seus próprios valores para `JWT_SECRET`, `API_KEY` e `SESSION_SECRET`. A observabilidade via Sentry é opcional: sem `NEXT_PUBLIC_SENTRY_DSN` definida a inicialização é ignorada e a aplicação roda normalmente.

## Licença e autoria

Desenvolvido por **Patrick Xavier Martins** e **Igor Alves dos Santos**.

Projeto de uso restrito, publicado aqui para fins acadêmicos e de avaliação. 