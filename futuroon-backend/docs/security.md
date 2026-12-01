# 🔐 Documentação: Auditoria de Vulnerabilidades

**Objetivo:** Impedir que bibliotecas com falhas de segurança conhecidas (CVEs) sejam enviadas para o repositório remoto.

## 1. Ferramenta Utilizada

Utilizamos o **NPM Audit** nativo do Node.js. Ele verifica a árvore de dependências do projeto (`package-lock.json`) contra o banco de dados de vulnerabilidades públicas.

## 2. Estratégia de Bloqueio (Pre-Push)

Diferente do Lint e dos Testes (que rodam no `pre-commit`), a verificação de segurança roda no gancho **`pre-push`**.

**Por que no `pre-push`?**

- **Performance:** O `npm audit` requer conexão com a internet e consulta externa. Rodar isso a cada commit tornaria o desenvolvimento lento.
- **Fluxo:** Permite que o desenvolvedor trabalhe localmente mesmo com avisos de segurança, mas bloqueia o envio do código para o servidor (GitHub/GitLab) até que seja resolvido.

## 3. Configurações

### Script no `package.json`

Configuramos o nível de sensibilidade para **HIGH**. Isso significa que avisos de nível "Baixo" ou "Moderado" não bloquearão o deploy, mas "Alto" e "Crítico" sim.

```json
"security:check": "npm audit --audit-level=high"

```

### Gancho `.husky/pre-push`

```bash
npm run security:check

```

## 4. Como resolver vulnerabilidades

Se o `git push` for bloqueado com uma mensagem de segurança, siga estes passos:

1. **Automático:** Tente rodar o comando de correção automática do npm:

```bash
npm audit fix

```

_Isso tenta atualizar as bibliotecas para versões seguras sem quebrar a compatibilidade (semver)._ 2. **Manual:** Se o automático não resolver, leia o relatório gerado no terminal, identifique a biblioteca problemática e verifique se há uma atualização manual disponível. 3. **Forçar Envio (Apenas em Emergências):**
Se for um falso positivo ou uma vulnerabilidade que não afeta seu uso específico, você pode pular a verificação (por sua conta e risco):

```bash
git push --no-verify
```
