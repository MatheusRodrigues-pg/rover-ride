# Regras do Projeto

## Execuções com Playwright MCP

Para **todas** as execuções utilizando o **Playwright MCP** neste projeto, leia e siga obrigatoriamente todas as diretrizes definidas em `docs/prompts/test-executor.md`.

Resumo obrigatório (consulte `docs/prompts/test-executor.md` para o procedimento completo):
- Atuar como QA Sênior executando exclusivamente o cenário fornecido, apenas via ferramentas do Playwright MCP.
- Ambiente: Google Chrome em modo headed (`headless: false`), URL principal `http://localhost:3000`, evidências em PNG salvas em `output/` organizadas por cenário.
- Sequência obrigatória: **executar → validar → capturar evidências → salvar arquivos → fechar a aba pelo Playwright MCP → confirmar o fechamento → emitir o relatório de execução**.
