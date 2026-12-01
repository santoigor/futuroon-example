# 🚀 Documentação: Pipeline de Integração Contínua (CI)

**Objetivo:** Automatizar a verificação de qualidade e segurança do código. Garantir que todo commit enviado para o repositório principal esteja estável, seguro e seguindo os padrões do projeto.

## 1. Visão Geral

Utilizamos o **GitHub Actions** para orquestrar nosso pipeline de CI. O fluxo é acionado automaticamente e serve como um "Quality Gate" (Portão de Qualidade), impedindo que código quebrado ou vulnerável seja integrado as branchs principais (`prod` e `dev`).

## 2. Fluxo de Execução

Sempre que um desenvolvedor realiza um **Push** ou abre um **Pull Request** para a branch `prod` ou para a branch `dev`, o seguinte fluxo é executado em um ambiente isolado (Ubuntu Linux):

```mermaid
flowchart LR
    Start([Push / PR]) --> Setup[Setup Ambiente]
    Setup --> Install[Instalação Deps]
    Install --> Gen[Prisma Generate]
    Gen --> Gate{Quality Gate}

    Gate -->|1. Padrão| Lint[ESLint]
    Gate -->|2. Segurança| Audit[NPM Audit]
    Gate -->|3. Lógica| Test[Testes Unitários]
    Gate -->|4. Compilação| Build[Nest Build]

    Lint & Audit & Test & Build --> Success([✅ Sucesso])

```

## 3. Detalhamento das Etapas

O pipeline (`ci.yml`) executa os seguintes passos sequenciais:

### 1. Preparação do Ambiente

- **Checkout:** Clona o código do repositório.
- **Setup Node.js:** Configura a versão 20 do Node.js.
- **Cache:** Utiliza cache inteligente do `npm` para acelerar o download de dependências em execuções futuras.

### 2. Instalação e Geração de Código

- **Instalação Limpa (`npm ci`):** Instala as dependências baseando-se estritamente no `package-lock.json`, garantindo reprodutibilidade.
- **Geração de Tipos (`prisma generate`):** Gera os tipos estáticos do Prisma Client (Database Client) necessários para que o TypeScript valide as queries de banco de dados.

### 3. O "Quality Gate" (Verificações)

Esta é a fase crítica. Se qualquer um dos comandos abaixo falhar, o pipeline é interrompido imediatamente.

| Verificação   | Comando                  | Descrição                                                                                    |
| ------------- | ------------------------ | -------------------------------------------------------------------------------------------- |
| **Linting**   | `npm run lint`           | Verifica erros de sintaxe e estilo de código (ESLint/Prettier).                              |
| **Segurança** | `npm run security:check` | Analisa a árvore de dependências em busca de vulnerabilidades de nível Alto ou Crítico.      |
| **Testes**    | `npm run test`           | Executa a suíte de testes unitários (Jest) para garantir a integridade da lógica de negócio. |
| **Build**     | `npm run build`          | Simula a compilação final para produção, garantindo que não há erros de tipagem impeditivos. |

## 4. Monitoramento

O status da integração contínua pode ser visualizado de duas formas:

1. **No GitHub:** Na aba **"Actions"** do repositório, onde é possível ver o log detalhado de cada passo.
2. **Nos Pull Requests:** O GitHub exibe um check (`✅` ou `❌`) ao final da página do PR, indicando se é seguro fazer o merge.
