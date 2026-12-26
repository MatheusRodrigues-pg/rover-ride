# Regras do Projeto

## Execuções com Playwright MCP

Para **todas** as execuções utilizando o **Playwright MCP** neste projeto, leia e siga obrigatoriamente todas as diretrizes definidas em `docs/prompts/test-executor.md`.

Resumo obrigatório (consulte `docs/prompts/test-executor.md` para o procedimento completo):
- Atuar como QA Sênior executando exclusivamente o cenário fornecido, apenas via ferramentas do Playwright MCP.
- Ambiente: Google Chrome em modo headed (`headless: false`), URL principal `http://localhost:3000`, evidências em PNG salvas em `output/` organizadas por cenário.
- Sequência obrigatória: **executar → validar → capturar evidências → salvar arquivos → fechar a aba pelo Playwright MCP → confirmar o fechamento → emitir o relatório de execução**.

## Massa de dados nos testes automatizados

- **Data de nascimento**: todo teste que precise preencher ou gerar uma data de nascimento (com base em idade) deve obrigatoriamente utilizar a função `birthDateForAge(age)` exportada em `playwright/support/helpers.ts`, em vez de datas fixas no código.

## Uso da fixture `app` nos specs

- **Sem `page` nos testes**: nenhum arquivo `*.spec.ts` deve receber ou usar a fixture `page` diretamente. Todo teste deve receber apenas `{ app }` e delegar interações e leituras de página (como URL) aos Page Objects em `playwright/support/pages/`.
- **Sem funções auxiliares nos specs**: nunca declarar funções auxiliares dentro de arquivos `*.spec.ts`. Toda função reutilizável ou de montagem de massa deve ficar em `playwright/support/` (como `helpers.ts` ou `db.ts`).
