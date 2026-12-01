# 🛡️ Documentação: Pipeline de Qualidade Local

**Objetivo:** Garantir que nenhum código fora do padrão ou com erros de sintaxe entre no repositório, automatizando a formatação e a lintagem antes de cada commit.

## 1. Ferramentas Utilizadas

Implementamos uma estratégia de **Git Hooks** (Ganchos do Git) usando duas ferramentas principais:

- **Husky**: Ferramenta que "ouve" os comandos do Git. Neste projeto, configuramos o gancho `pre-commit` (disparado ao tentar commitar algo).
- **Lint-staged**: Filtra apenas os arquivos que estão na "stage area" (arquivos que você deu `git add`). Isso evita rodar o lint no projeto inteiro, tornando o commit rápido.

## 2. Como Funciona o Fluxo

O processo é totalmente transparente para o desenvolvedor:

1. Você roda `git add .` e `git commit -m "mensagem"`.
2. O **Husky** intercepta o commit antes dele ser concluído.
3. O **Lint-staged** entra em ação e verifica apenas os arquivos `.ts` modificados.
4. Ele roda em sequência:

- `eslint --fix`: Procura erros de lógica/padrão e tenta corrigir automaticamente.
- `prettier --write`: Formata o código (identação, vírgulas, aspas) para o padrão do projeto.
- `npm run test -- --findRelatedTests`: Roda **apenas** os testes unitários relacionados aos arquivos que você alterou. Se você quebrou um teste existente, o commit é bloqueado.

5. **Se tudo estiver OK:** O commit é realizado e os arquivos corrigidos são salvos.
6. **Se houver erro:** O commit é cancelado e o erro é exibido no terminal para você corrigir.

## 3. Configurações

### Arquivo `.husky/pre-commit`

Este script é o gatilho inicial.

```bash
npx lint-staged

```

### Arquivo `package.json`

A configuração das regras está definida diretamente no JSON:

```json
"lint-staged": {
  "*.ts": [
    "eslint --fix",
    "prettier --write"
  ]
}

```

## 4. Troubleshooting e Comandos Úteis

### 🚨 Como pular a verificação (Bypass)

Em casos de emergência (ex: salvar um trabalho em progresso quebrado para trocar de branch), você pode pular a verificação adicionando a flag `--no-verify` (ou `-n`):

```bash
git commit -m "wip: salvando trabalho quebrado" --no-verify

```

> **Atenção:** Evite usar isso para enviar código para a branch `main` ou `develop`.

### ⚠️ Erros comuns

Se o commit falhar com mensagens do ESLint, leia o terminal. Muitas vezes ele dirá _"Variable 'x' is defined but never used"_. Você deve remover a variável ou corrigir o código antes de tentar commitar novamente.

---
