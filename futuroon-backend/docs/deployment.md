# Deploy em Produção

Este guia cobre o deploy da API no Render com banco no Neon e o uso correto dos endpoints de health.

## 1) Pré-requisitos

- Conta no Render.
- Banco PostgreSQL criado no Neon.
- `DATABASE_URL` do Neon com SSL (`sslmode=require`).

## 2) Deploy no Render (Blueprint)

O projeto usa os manifests:

- [render.prod.yaml](../render.prod.yaml) para produção.
- [render.staging.yaml](../render.staging.yaml) para homologação.

### Build e start

- `buildCommand`: `npm ci && npx prisma generate && npm run build`
- `startCommand`: `sh -c 'if [ -n "$DIRECT_URL" ]; then DATABASE_URL="$DIRECT_URL" npx prisma migrate deploy; else npx prisma migrate deploy; fi && node dist/src/main.js'`
- `healthCheckPath`: `/health`

### Variáveis obrigatórias

- `NODE_ENV=production`
- `DATABASE_URL` (Neon com pooling)
- `DIRECT_URL` (Neon sem pooling, usada para migration)
- `ALLOWED_ORIGINS` (lista de origens separadas por vírgula)
- `DEVELOPER_EMAIL_1`
- `DEVELOPER_EMAIL_2` (opcional)
- `DEVELOPER_DEFAULT_PASSWORD`
- `DEVELOPER_EVENTS_MAX` (opcional, padrão `300`)
- `DEVELOPER_EVENTS_DEFAULT_LIMIT` (opcional, padrão `50`)
- `JWT_SECRET`
- `JWT_EXPIRES_IN` (access token, ex.: `30m`)
- `JWT_REFRESH_EXPIRES_IN` (refresh token, ex.: `7d`)
- `API_KEY` (obrigatória fora de `development` para rotas protegidas)

## 3) Endpoints de Health

### Público

- `GET /health/live`
  - Verifica apenas se o processo está vivo.
  - Contrato mínimo público:

    ```json
    {
      "status": "ok",
      "timestamp": "2026-02-25T12:00:00.000Z"
    }
    ```

  - Retorna `200`.

- `GET /health`
  - Resumo operacional para monitoramento externo (Render).
  - Verifica dependência crítica (banco) sem expor detalhes internos.
  - Contrato mínimo público:

    ```json
    {
      "status": "ok",
      "database": "up",
      "timestamp": "2026-02-25T12:00:00.000Z"
    }
    ```

  - Retorna `200` quando saudável e `503` quando degradado.

### Interno (protegido)

- `GET /health/ready`
  - Readiness detalhado com checks por componente.
  - Protegido com JWT (`Authorization: Bearer <token>`).
  - Mantém metadados internos (`uptimeSeconds`, `environment`, `version`).
  - Retorna `401` sem token válido.
  - Retorna `200` quando pronto e `503` quando degradado.

## 4) Neon (banco)

### URL recomendada

Exemplo recomendado:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@PROJECT-pooler.neon.tech/DB?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@PROJECT.neon.tech/DB?sslmode=require"
```

### Migrations

As migrations são aplicadas automaticamente no start usando `DIRECT_URL` quando disponível:

```bash
npx prisma migrate deploy
```

## 5) Hardening mínimo

- Não versionar `.env.production`.
- Usar `JWT_SECRET` forte (32+ caracteres).
- Restringir `ALLOWED_ORIGINS` aos domínios reais.
- Manter `/health/ready` apenas para acesso autenticado interno.
- Expor aplicação somente em HTTPS.
