# Futuroon

O Futuroon é um sistema de gestão educacional robusto, desenvolvido para centralizar e otimizar o fluxo de trabalho de instituições de ensino, integrando coordenadores, cursos, turmas e alunos numa interface intuitiva e performática.

## Funcionalidades Principais

- **Gestão Administrativa**: Controlo total sobre o registo de coordenadores e estrutura de cursos.
- **Controlo Académico**: Gestão dinâmica de turmas, horários e matrículas de alunos.
- **Dashboards Analíticos**: Visualização de dados de desempenho e indicadores institucionais através de gráficos interativos.
- **Relatórios em PDF**: Geração automática de listagens, certificados e documentos académicos.
- **Interface Responsiva**: Experiência de utilizador otimizada para Desktop e dispositivos móveis.

## Stack Tecnológica

| Categoria     | Tecnologia            | Versão |
| ------------- | --------------------- | ------ |
| Framework     | Next.js               | 16.1.5 |
| Biblioteca UI | React                 | 19.2.3 |
| Linguagem     | TypeScript            | 5.x    |
| Estilização   | Tailwind CSS          | 4.x    |
| Componentes   | Radix UI              | -      |
| Formulários   | React Hook Form + Zod | -      |
| Gráficos      | Recharts              | 3.7.0  |
| Ícones        | Lucide React          | -      |
| PDF           | jsPDF                 | 4.0.0  |

## Configuração (Variáveis de Ambiente)

Para que o frontend comunique corretamente com a API, é necessário configurar as variáveis de ambiente.

1. Crie um ficheiro `.env.local` na raiz do projeto.
2. Adicione a seguinte configuração:

```bash
# URL base da API do sistema (Backend)
BACKEND_URL=http://localhost:3333

# Segredo para encriptação de sessão
SESSION_SECRET=sua-chave-secreta-local
```

> **Nota**: Certifique-se de que a URL não termina com uma barra (`/`) para evitar erros de concatenação nas rotas.

## Estrutura do Projeto

```
futuroon/
├── .devcontainer/      # Configuração do ambiente isolado (Docker)
├── public/             # Ativos estáticos (imagens, favicons)
├── src/
│   ├── app/            # Rotas e páginas (App Router)
│   ├── components/     # Componentes React (UI, Admin, Forms)
│   ├── contexts/       # Provedores de estado global (ex: Autenticação)
│   ├── data-access/    # Camada de abstração e acesso a dados
│   ├── lib/            # Utilitários, validações e instâncias de libs
│   └── services/       # Regras de negócio e integração com a API
├── package.json        # Dependências e scripts do projeto
└── tsconfig.json       # Configuração do TypeScript
```

## Como Rodar o Projeto

### Pré-requisitos

- Node.js 22.x ou superior
- npm 10.x ou superior
- Docker (opcional, para Dev Container)

### Dev Container (Recomendado)

Ambiente de desenvolvimento totalmente configurado com as extensões necessárias.

1. Certifique-se de que o Docker está em execução.
2. Abra o projeto no VS Code e aceite a sugestão "Reopen in Container" (ou use o comando `Dev Containers: Reopen in Container`).
3. Execute o servidor:

```bash
npm run dev
```

### Docker Standalone

```bash
docker run -it --rm \
  -v $(pwd):/workspaces/futuroon \
  -w /workspaces/futuroon \
  -p 3000:3000 \
  --name futuroon-front \
  mcr.microsoft.com/devcontainers/typescript-node:1-22-bookworm \
  bash -c "npm install && npm run dev"
```

### Execução Local

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar o servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Scripts Disponíveis

| Comando             | Descrição                                            |
| ------------------- | ---------------------------------------------------- |
| `npm run dev`       | Inicia o servidor de desenvolvimento com Hot Reload. |
| `npm run dev:clean` | Limpa o cache do Next.js e reinicia o servidor.      |
| `npm run build`     | Compila a aplicação para produção.                   |
| `npm run start`     | Inicia a aplicação em modo de produção após a build. |
| `npm run lint`      | Executa o linter para verificar padrões de código.   |
| `npm run test`      | Executa os testes unitários (Vitest).                |
| `npm run test:unit` | Executa os testes unitários (Vitest).                |
| `npm run test:watch` | Executa testes unitários em modo watch.             |
| `npm run test:e2e`  | Builda a app e executa os testes E2E (Playwright).   |
| `npm run test:e2e:install` | Instala browsers e dependências do Playwright. |
| `npm run security:check` | Executa scan Snyk de dependências (usado no pre-push). |
| `npm run security:deps` | Executa scan Snyk de dependências com threshold high. |
| `npm run security:code` | Executa análise estática de código com Snyk Code. |
| `npm run security:merge-main` | Executa dependências + análise estática de código. |

## Segurança com Snyk

### Pre-push (local)

O hook [pre-push](.husky/pre-push) executa `npm run security:check`, que roda `snyk test --severity-threshold=high`.

Isto bloqueia o push quando houver vulnerabilidades `high` ou `critical` nas dependências.

Antes de usar localmente, autentique uma vez:

```bash
npx snyk auth
```

### Merge com a main (CI)

No GitHub Actions, o job `snyk-main-security` roda apenas em `push` para `main` e executa:

- `npm run security:deps`
- `npm run security:code`

Para funcionar no CI, configure o secret `SNYK_TOKEN` no repositório.

## Testes

### Testes Unitários e Integração (Vitest + MSW)

Os testes unitários usam Vitest e MSW no modo Node para interceptar chamadas HTTP sem depender de API externa.

```bash
# executar uma vez
npm run test:unit

# modo watch
npm run test:watch
```

### Testes End-to-End (Playwright)

Os testes E2E sobem:
1. Um Mock Server local usando handlers do MSW (`tests/e2e/mock-server.ts`);
2. A aplicação Next.js em modo produção (`next start`), apontando `BACKEND_URL` para o mock.

```bash
# instalar browsers do Playwright
npm run test:e2e:install

# executar suite e2e
npm run test:e2e
```

### Variáveis de Ambiente para Testes

Use `.env.test.example` como base para ambiente de testes:

```bash
BACKEND_URL=http://127.0.0.1:4010
SESSION_SECRET=session-secret-local-tests
NODE_ENV=test
```

No CI (GitHub Actions), essas variáveis são definidas no workflow para manter paridade com a execução local.

## Licença

Este projeto é privado e de uso restrito. Todos os direitos reservados à equipe Futuroon.
