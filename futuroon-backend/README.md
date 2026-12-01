# 🚀 Futuroon - Backend API

> Sistema de centralização de dados e geração de relatórios de impacto para a ONG Futuroon.

![CI/CD Pipeline](https://github.com/seu-usuario/seu-repo/actions/workflows/ci.yml/badge.svg)
![Node Version](https://img.shields.io/badge/node-20.x-green)
![NestJS](https://img.shields.io/badge/nestjs-10.x-red)

## 📋 Sobre o Projeto

O **Futuroon Backend** é uma API RESTful desenvolvida com **NestJS** seguindo os princípios de **Clean Architecture** e **Domain-Driven Design (DDD)**. O objetivo é fornecer uma plataforma robusta, escalável e fácil de manter para gerenciar os dados operacionais da ONG.

### 🛠️ Tech Stack

- **Runtime:** Node.js (v20)
- **Framework:** NestJS
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Deploy:** Render + Neon
- **Docs:** Swagger (OpenAPI) & Hygen (Generators)

---

## 🐳 Ambiente de Desenvolvimento (Dev Container)

Este projeto foi configurado para rodar nativamente dentro de um **Dev Container**. Isso garante que todos os desenvolvedores tenham exatamente as mesmas versões de Node, Git e extensões do VS Code, sem precisar instalar nada na máquina local além do Docker.

### Pré-requisitos

1.  [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e rodando.
2.  [VS Code](https://code.visualstudio.com/) instalado.
3.  Extensão [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers) do VS Code.

### 🚀 Como Rodar (Passo a Passo)

1.  **Clone o repositório:**

    ```bash
    git clone [https://github.com/seu-usuario/futuroon-backend.git](https://github.com/seu-usuario/futuroon-backend.git)
    cd futuroon-backend
    ```

2.  **Abra no VS Code:**

    ```bash
    code .
    ```

3.  **Inicie o Container:**
    - O VS Code detectará a pasta `.devcontainer` e mostrará um pop-up: _"Reopen in Container"_. Clique nele.
    - _Alternativa:_ Pressione `F1` -> Digite `Dev Containers: Reopen in Container`.
    - ☕ **Aguarde:** Na primeira vez, o Docker vai baixar as imagens e configurar o ambiente. Isso pode levar alguns minutos.

4.  **Configuração Automática:**
    - Ao terminar de carregar, o terminal do VS Code já estará aberto dentro do Linux do container.
    - As dependências (`npm install`) serão instaladas automaticamente.

5.  **Configurar Variáveis de Ambiente:**

    ```bash
    cp .env.example .env
    ```

    _Ajuste as variáveis no `.env` se necessário (o padrão já funciona com o Docker Compose)._

6.  **Subir o Banco de Dados e Rodar Migrations:**

    ```bash
    # Sobe o Postgres (definido no docker-compose.yml)
    docker compose up -d db

    # Gera o cliente do Prisma e roda as migrations
    npx prisma migrate dev
    ```

7.  **Rodar a Aplicação:**
    ```bash
    npm run start:dev
    ```
    _A API estará disponível em: `http://localhost:3333`_
    _Documentação Swagger: `http://localhost:3333/docs`_

### 🔐 Integração com autenticação

No fluxo de login, o frontend deve enviar estes headers customizados para registrar corretamente o dispositivo e o IP da sessão:

- `x-user-agent`: user agent real do navegador/dispositivo.
- `x-user-ip`: IP real do usuário, quando disponível.

Exemplo de requisição:

```http
POST /auth/login
x-user-agent: Mozilla/5.0 ...
x-user-ip: 203.0.113.10
```

Esses valores são usados para identificar a sessão ativa e listar dispositivos corretamente no endpoint de sessões.

---

## ⚡ CLI & Geradores de Código

Para manter a consistência da arquitetura e acelerar o desenvolvimento, utilizamos o **Hygen**. Não crie arquivos manualmente!

| Ação                 | Comando                                                      |
| :------------------- | :----------------------------------------------------------- |
| **Criar Feature**    | `npm run make:feature -- NomeFeature`                        |
| **Criar Service**    | `npm run make:service -- NomeUsecase --module feature`       |
| **Criar Controller** | `npm run make:controller -- NomeController --module feature` |
| **Criar Repository** | `npm run make:repository -- NomeEntidade --module feature`   |

> 📖 **Leia o guia completo do CLI:** [docs/cli.md](./docs/cli.md)

---

## 📚 Documentação Técnica

A documentação detalhada do projeto encontra-se na pasta `/docs`.

### 🏗️ Arquitetura e Desenvolvimento

- **[Guia do CLI e Geradores](./docs/cli.md):** Como utilizar os scripts de automação (Hygen).
- **[Arquitetura do Projeto](./docs/architecture.md):** Explicação sobre DDD, Clean Architecture e camadas.
- **[Decisões de Arquitetura (ADR)](./docs/adr/001-estrutura-em-camadas.md):** Histórico de decisões técnicas importantes.
- **[Fluxo de Trabalho](./docs/workflow.md):** Como trabalhamos com Git e branches.

### 🛡️ Qualidade e Segurança

- **[Guia de Testes](./docs/testing.md):** Padrões para testes Unitários e E2E.
- **[Segurança](./docs/security.md):** Diretrizes e práticas de segurança da aplicação.
- **[Hardening](./docs/hardening.md):** Configurações para endurecimento do servidor e ambiente.

### 🚀 Infraestrutura e DevOps

- **[Integração Contínua (CI)](./docs/ci.md):** Como funciona o pipeline de testes e lint.
- **[Deploy Contínuo (CD)](./docs/cd.md):** Processo de entrega automática.
- **[Manual de Deploy](./docs/deployment.md):** Passos para subir a aplicação em produção.

### 🤝 Comunidade

- **[Guia de Contribuição](./docs/CONTRIBUTING.md):** Como colaborar com o projeto.

---

## 🧪 Comandos Úteis

| Comando             | Descrição                                           |
| :------------------ | :-------------------------------------------------- |
| `npm run start:dev` | Roda a API em modo de desenvolvimento (watch mode). |
| `npm run test`      | Roda os testes unitários (`.spec.ts`).              |
| `npm run test:e2e`  | Roda os testes de ponta a ponta (`.e2e-spec.ts`).   |
| `npm run lint`      | Verifica erros de estilo de código (ESLint).        |
| `npm run format`    | Formata o código automaticamente (Prettier).        |
| `npx prisma studio` | Abre interface visual para ver o Banco de Dados.    |

---

## 🤝 Contribuição

1.  Crie uma branch a partir da `dev`: `git checkout -b feature/minha-feature`
2.  Use o CLI para gerar os arquivos.
3.  Garanta que os testes passaram: `npm run test`
4.  Abra um Pull Request para a branch `dev`.

---

_Desenvolvido por Patrick Xavier Martins e Igor Alves dos Santos._
