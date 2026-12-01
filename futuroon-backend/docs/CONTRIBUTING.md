📘 Guia de Contribuição — Projeto FuturoOn-Backend

Este documento define os padrões de versionamento e colaboração para o desenvolvimento do backend do projeto FuturoOn-Backend.

📦 Padrão de Commits (Conventional Commits)

Utilizamos o padrão Conventional Commits para:

- Manter o histórico de commits limpo e padronizado
- Facilitar automações futuras (ex: changelog, versionamento semântico)
- Melhorar a leitura e revisão de código

🧱 Estrutura da Mensagem de Commit
tipo(escopo opcional): descrição curta no imperativo

[corpo opcional - descrição mais detalhada]

Exemplo
feat(auth): implementa login com JWT

🏷️ Tipos Permitidos de Commit

|Tipo |	Descrição |	Exemplo |
|-------|----------|---------|
| feat |	Adição de uma nova funcionalidade |	feat(auth): implementa login com JWT |
| fix |	Correção de bug ou falha |	fix(db): corrige timeout na conexão
| docs |	Alterações apenas em documentação |	docs(readme): adiciona instruções de setup |
| style |	Formatação de código (sem alteração de lógica) |	style(user): ajusta formatação do service |
|refactor |	Refatoração de código sem adicionar funcionalidade ou corrigir bug |	refactor(core): simplifica lógica de validação |
| perf |	Melhoria de performance |	perf(api): otimiza query de listagem
| test |	Adição ou correção de testes |	test(auth): adiciona testes unitários |
| chore |	Tarefas de manutenção, configs ou dependências |	chore(deps): atualiza versão do nestjs |
| ci |	Alterações em pipelines ou arquivos de CI/CD |	ci(pipeline): adiciona step de lint |

📐 Regras Gerais

Utilize verbo no imperativo

✅ adiciona, corrige, remove
❌ adicionando, corrigido, adicionei

Escreva os commits em português (decisão de projeto)

Inicie a descrição com letra minúscula

Limite a primeira linha a no máximo 72 caracteres

O escopo é opcional, mas recomendado para melhor rastreabilidade

Ex: auth, db, api, core, pipeline