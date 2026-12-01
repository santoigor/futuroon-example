# 🚀 Documentação: Pipeline de Entrega Contínua (CD)

**Objetivo:** Garantir que, após a aprovação nos testes (CI), a nova versão da aplicação seja enviada automaticamente para o ambiente de produção (Render).

## 1. Estratégia de Deploy

Utilizamos a abordagem de **Deploy Hooks** (Ganchos de Implantação).
Em vez de fornecer ao GitHub acesso total à conta do Render (o que seria um risco de segurança), fornecemos apenas uma URL única e secreta. Quando o GitHub Actions faz uma requisição POST para essa URL, o Render inicia o processo de atualização.

## 2. Fluxo de Execução

```mermaid
flowchart LR
    CI[✅ CI Quality Gate] -->|Sucesso| Deploy{É branch prod?}
    Deploy -->|Sim| Hook[Chama Deploy Hook]
    Deploy -->|Não| Skip[Pula Deploy]
    Hook --> Render[☁️ Render: Rebuild & Restart]

```

## 3. Configuração Necessária (Futuro)

Quando o serviço for criado no Render, será necessário configurar a chave secreta no GitHub.

### Passo 1: Obter o Hook no Render

1. Acesse o Dashboard do Render.
2. Vá em **Settings** do seu Web Service.
3. Procure por **Build & Deploy** > **Deploy Hook**.
4. Copie a URL (ex: `https://api.render.com/deploy/srv-c...`).

### Passo 2: Configurar no GitHub

1. Vá no repositório do GitHub > **Settings**.
2. Menu lateral: **Secrets and variables** > **Actions**.
3. Clique em **New repository secret**.
4. **Name:** `RENDER_DEPLOY_HOOK_URL`
5. **Value:** Cole a URL copiada do Render.

## 4. Comportamento Atual (Modo Preparação)

Enquanto a variável `RENDER_DEPLOY_HOOK_URL` não for definida nos segredos do repositório, o pipeline de CD exibirá a mensagem:

> _"⚠️ RENDER_DEPLOY_HOOK_URL não definida. O deploy foi pulado (Modo Preparação)."_

Isso garante que o pipeline fique **Verde (Sucesso)** mesmo sem o deploy configurado, evitando falsos negativos.
