# Revisão antes de entregar

Corrija tudo o que falhar neste checklist. Só então entregue o resumo.

## Fidelidade ao cenário

- [ ] Teste novo tem o título igual ao nome do cenário (ou cenário + identificação da linha de Exemplos). Nenhum teste antigo foi renomeado.
- [ ] Há uma asserção para cada **Então** e cada **E**, e nenhuma além delas (respeitando métodos legados que já encapsulam a asserção).
- [ ] Nenhum passo, regra de negócio ou resultado esperado foi inventado.
- [ ] Qualquer texto visto na tela e ausente na especificação foi registrado no resumo.

## Arquitetura do projeto

- [ ] Spec criado na pasta correta do módulo/domínio dentro do `testDir` do projeto.
- [ ] Page Object criado na pasta padrão do projeto e registrado na fixture (se o projeto usar fixture) ou instanciado conforme o padrão existente.
- [ ] Page Object novo sem `expect`, sem credencial hardcoded, sem URL absoluta e sem ID de massa fixo.
- [ ] Nenhum arquivo ou Page Object legado foi refatorado fora do que o cenário pediu.
- [ ] `playwright.config.*`, `package.json`, credenciais, connection strings e `baseURL` permaneceram intactos.

## Locators e esperas

- [ ] Locators novos seguem a prioridade `getByRole` → `getByLabel` → `getByPlaceholder` → `getByTestId` (ou a ordem documentada pelo projeto).
- [ ] Não há `getByText` solto, XPath, subida no DOM (`/..`) nem classe CSS frágil no código novo.
- [ ] Não há `waitForTimeout`.
- [ ] Não há timeouts manuais arbitrários copiados sem necessidade.

## Dados e isolamento

- [ ] Identificadores de massa são exclusivos e não colidem com outros specs.
- [ ] Pré-condições preparadas pelo mecanismo do projeto, seguindo o padrão de limpeza existente.
- [ ] Nenhuma tabela, coluna ou contrato de API foi inventado sem confirmação.
- [ ] Em listas/catálogos compartilhados, não há asserção de contagem total nem posição fixa.
- [ ] Nenhuma dependência ou padrão fora do escopo do projeto foi introduzido sem pedido.

## Execução

- [ ] O arquivo rodou com `npx playwright test <arquivo>` (com `--project=<project>` se o config usar projects).
- [ ] O resumo relata o resultado real. "Passou" só se essa execução realmente passou.
- [ ] Rodou em série (`--repeat-each=3 --workers=1`) mantendo o mesmo resultado (quando executável).
- [ ] Falha de produto está reportada com esperado e observado, sem asserção alterada.
- [ ] Não ficou `test.only`, `test.skip` nem asserção comentada.
