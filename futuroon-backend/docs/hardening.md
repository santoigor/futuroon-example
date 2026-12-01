# 🛡️ Documentação: Hardening da API

**Objetivo:** Reduzir a superfície de ataque da API implementando camadas de proteção contra abusos (DDoS leve) e exploração de vulnerabilidades web conhecidas.

## 1. Camadas de Proteção

### A. Helmet (Proteção de Headers)

Utilizamos o middleware `helmet` para configurar automaticamente headers HTTP seguros.

- **O que ele faz:** Remove o header `X-Powered-By` (que revela que usamos Express/Node), ativa proteção XSS, evita Clickjacking (X-Frame-Options), entre outros.
- **Implementação:** `src/main.ts`

### B. CORS Restritivo (Cross-Origin Resource Sharing)

Configuramos o CORS para negar requisições vindas de domínios desconhecidos.

- **Política:** Apenas origens listadas na variável de ambiente `ALLOWED_ORIGINS` podem consumir a API.
- **Formato:** Informe múltiplas origens separadas por vírgula, sem espaços extras.
- **Configuração (.env):**

  ```env
  ALLOWED_ORIGINS=http://localhost:3000,https://app.exemplo.com
  ```

- **Headers customizados de autenticação:** As rotas de login usam `x-user-agent` e `x-user-ip` para registrar corretamente a sessão do usuário quando o navegador/proxy não fornece esses dados de forma confiável.

````

### C. Rate Limiting (Throttler)

Implementamos um limitador de taxa para evitar força bruta e sobrecarga de requisições.

* **Ferramenta:** `@nestjs/throttler`
* **Regra Atual:** Máximo de **10 requisições** a cada **60 segundos** por IP.
* **Comportamento:** Se o limite for excedido, a API retorna `429 Too Many Requests`.
* **Escopo:** Global (aplicado a todas as rotas via `APP_GUARD` no `AppModule`).

## 2. Como testar o Hardening

### Testando Rate Limit

Faça mais de 10 requisições rápidas para qualquer endpoint (ex: F5 no navegador ou loop no curl).
**Resultado esperado:**

```json
{
  "statusCode": 429,
  "message": "ThrottlerException: Too Many Requests"
}

````

### Testando Headers (Helmet)

Ao inspecionar a resposta da API (via Network do navegador ou Postman), você **NÃO** deve ver:

- `X-Powered-By: Express`

E **DEVE** ver headers de segurança como:

- `Content-Security-Policy`
- `X-Content-Type-Options: nosniff`
