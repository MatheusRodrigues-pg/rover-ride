# Boas práticas de Spec (Playwright + TypeScript)

## Onde criar e como importar

- Coloque o arquivo `*.spec.ts` no `testDir` definido no `playwright.config.*`, respeitando a divisão de subpastas por módulo/domínio do projeto.
- Importe `test` e `expect` da fixture customizada do projeto (quando existir) ou de `@playwright/test`.
- Importe helpers de massa/banco/API e tipos apenas nos specs que realmente precisam deles.
- Use `page` diretamente no spec apenas para asserções da página do Playwright que não pertencem a um Page Object (como `expect(page).toHaveTitle(...)` ou `expect(page).toHaveURL(...)`).

## Estrutura do teste

- **Contexto** comum a todos os cenários do arquivo vai no `test.beforeEach`.
- Dentro de cada `test`: primeiro a preparação de massa/estado (Arrange), depois as ações do usuário (Act), depois as asserções (Assert).
- Um `test` por cenário — ou um `test` por linha de **Exemplos** em Esquema do Cenário.
- Título novo igual ao nome do cenário. Nunca renomeie testes pré-existentes.
- Siga a estratégia de autenticação já adotada pelo projeto (`beforeEach`, fixture autenticada ou `storageState` já configurado). Não introduza uma nova estratégia sem pedido.

## Asserções

- Escreva uma asserção no spec para cada **Então** e cada **E** do cenário — nem a menos, nem a mais.
- Prefira asserções web-first com auto-waiting: `toBeVisible`, `toHaveText`, `toContainText`, `toHaveURL`, `toBeDisabled`, `toBeEnabled`, `toHaveValue`, `toHaveTitle`.
- Use `toHaveCount` apenas para elementos escopados ao próprio teste; nunca conte registros globais de listas compartilhadas.
- Valide o valor exato exibido pela tela para o resultado esperado.
- Não copie timeouts manuais altos (ex.: `{ timeout: 10_000 }`) de exceções legadas para asserções novas sem justificativa real.
- Se um Page Object legado já realiza um `expect` interno em um método reutilizado, não duplique a mesma asserção no spec.

## Esperas e isolamento

- **Nunca use `waitForTimeout`.** Confie no auto-waiting das ações e asserções do Playwright.
- **Nunca deixe `test.only`, `test.skip` ou asserções comentadas.**
- Garanta independência de ordem para funcionar com execução paralela (`fullyParallel`).
- Não aumente `retries` no config nem no teste para mascarar instabilidade.

## Estilo e nomes

- Siga aspas, ponto e vírgula, indentação e convenção de idioma do arquivo ou módulo editado. Não reformate arquivos antigos inteiros fora do escopo.
- Por padrão (quando o projeto não define outra regra): identificadores de código em inglês; títulos de teste, massa e textos esperados no idioma da especificação e da tela.
