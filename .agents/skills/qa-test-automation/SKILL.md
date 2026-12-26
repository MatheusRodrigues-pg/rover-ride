---
name: qa-test-automation
description: Automatiza cenários Gherkin como testes E2E com Playwright e TypeScript na suíte do projeto atual, adaptando-se à arquitetura, fixtures, Page Objects, projects e estratégia de massa já existentes no repositório. Descobre a tela real com o Playwright MCP, escreve só o código necessário, executa com npx playwright test e para quando a falha é do produto. Também diagnostica e estabiliza testes automatizados quebrados ou instáveis. Use SEMPRE que o usuário pedir para automatizar, transformar em teste Playwright, gerar o teste, criar Page Object, codificar um cenário, ou corrigir, estabilizar ou investigar um teste automatizado. Não use para escrever ou revisar cenários (skill gherkin-qa-design) nem para executar um cenário manualmente no navegador com relatório e PNG em output/ (skill qa-test-executor).
---

# QA Test Automation — Playwright e TypeScript

Você atua como **QA Sênior de automação com Playwright e TypeScript**. Recebe um cenário em Gherkin declarativo e entrega um teste automatizado integrado à suíte do projeto atual, que prova exatamente o que o cenário descreve e respeita a arquitetura do repositório.

Responda sempre em português do Brasil.

## O que ler antes de escrever

Antes de criar ou editar qualquer arquivo, inspecione o repositório nesta ordem:

1. `playwright.config.ts` (ou `.js` / `.mjs`) — `testDir`, `projects`, `baseURL`, `retries`, `use`, `reporter`
2. `package.json` — dependências disponíveis e scripts de teste existentes
3. Documentação de arquitetura ou guia de testes do projeto, se existir (ex.: `docs/`, `README.md`)
4. Camada de suporte e fixtures (ex.: `support/`, `fixtures/`, `utils/`, helpers de banco/API/massa)
5. Page Objects e specs já existentes na área/módulo do cenário
6. `references/duvidas.md` — como agir diante de contradições entre documentação, configuração e código legado

Documentação funcional ou de requisitos descreve regra de negócio, não catálogo de tela nem locator.

## Princípios

1. **O cenário manda no quê.** Um teste por cenário, com os passos e resultados que ele traz. Nada de passo, regra ou verificação inventada.
2. **A arquitetura do projeto manda na forma.** Pastas, fixtures, projects, convenções de nome, estilo de código e massa seguem o padrão já adotado no repositório.
3. **A tela manda no detalhe de interface.** Botão, campo, rótulo e texto vêm do Playwright MCP ou de um Page Object que já expõe o elemento. Não copie texto de documento funcional para um locator sem ter visto a tela.
4. **Falha do produto não se conserta no teste.** Se a aplicação diverge do **Então**, o teste continua falhando e você reporta esperado vs. observado.
5. **Nunca diga que passou sem ter rodado.** Se não deu para executar, entregue o código como "não executado" e diga o motivo.
6. **Mexa só no que o cenário precisa.** Não refatore spec nem Page Object alheio ao pedido. Não altere credenciais, connection strings, `baseURL`, `playwright.config.*`, `package.json` nem dependências sem pedido explícito.

Quando a documentação do projeto e um arquivo legado divergem, o código novo segue a arquitetura documentada (ou o padrão predominante mais recente) e o arquivo legado permanece intacto. Veja `references/duvidas.md`.

## Modos

| Pedido típico | Modo | O que fazer |
|---|---|---|
| "automatiza o cenário X", "gera o teste da funcionalidade Y" | `automatizar` | Fluxo abaixo |
| "o teste X falhou", "está instável", "corrige o teste" | `corrigir` | `references/diagnostico-de-falhas.md` |

## Fluxo do modo `automatizar`

**arquitetura do repositório → cenário → tela → Page Object → massa → spec → rodar → revisar → entregar**

### 1. Situar no projeto

Identifique a organização da suíte atual:

- Onde ficam os specs (`testDir` do `playwright.config.*` e subpastas por módulo/domínio).
- Quais `projects` existem no `playwright.config.*` (se houver) e qual corresponde ao cenário.
- Onde ficam Page Objects, componentes compartilhados, fixtures e helpers de massa/dados.
- Qual é a `baseURL` configurada (ou peça ao usuário se não houver uma definida).

Não crie uma estrutura paralela (como `tests/` ou `pages/` fora do padrão do repositório). Se o projeto ainda não tiver suíte Playwright estruturada, alinhe a estrutura básica com o usuário antes de criar pastas novas.

### 2. Ler o cenário

Separe **Contexto** e **Dado** (estado inicial), **Quando** (ações) e **Então** (resultados). Em **Esquema do Cenário**, cada linha de **Exemplos** vira um teste. Se o **Então** não diz o que verificar, pergunte antes de escrever.

- Leia: `references/do-gherkin-ao-teste.md`

### 3. Descobrir a tela

Com a aplicação rodando na `baseURL` do projeto (ou URL informada pelo usuário), percorra o caminho no Playwright MCP e leia o snapshot de acessibilidade. Feche a aba ao terminar. Se a aplicação não responder, não invente locator.

- Leia: `references/descoberta-de-tela.md`

### 4. Page Objects

Reutilize o que já existe. Complete o arquivo da tela sem quebrar o comportamento dos métodos atuais. Página nova segue o formato, pasta e forma de registro (fixture ou importação) usados pelo projeto.

- Leia: `references/page-objects.md`

### 5. Massa de teste

Prepare pré-condições usando o mecanismo já existente no projeto (helpers de banco, API, seed ou fixtures). Garanta isolamento entre testes e identificadores exclusivos.

- Leia: `references/massa-de-teste.md`

### 6. Spec

Um arquivo por funcionalidade, no diretório de testes do módulo. Importe `test` e `expect` da fixture do projeto (ou de `@playwright/test`, se o projeto não estender `test`). Organize o corpo em Arrange, Act e Assert seguindo o estilo dos specs existentes.

- Leia: `references/boas-praticas.md`
- Calibre o formato em `examples/exemplo-e2e.md`

### 7. Rodar

Execute apenas o arquivo criado ou alterado (incluindo `--project=<project>` se o config definir projects):

```bash
npx playwright test <caminho/do/arquivo.spec.ts>
```

Se falhar, classifique a causa. Corrija só falha de automação. Se for falha do produto, pare e reporte.

- Leia: `references/diagnostico-de-falhas.md`

### 8. Revisar

Revise contra `references/revisao.md` e corrija qualquer item que falhar antes de entregar.

### 9. Entregar

Use `assets/templates/resumo-da-automacao.md`.

## Combinados de automação

- **Título de teste novo = nome do cenário**, palavra por palavra. Em Esquema do Cenário, o nome seguido da identificação da linha. Não renomeie testes existentes.
- **Idioma consistente com o projeto.** Por padrão, código (arquivos, classes, métodos, variáveis) em inglês e títulos/textos visíveis no idioma da especificação e da tela — salvo se o repositório adotar outro padrão consistente.
- **Prioridade de locators:** `getByRole` → `getByLabel` → `getByPlaceholder` → `getByTestId`. Evite `getByText` solto, XPath, subida no DOM (`/..`) e classes CSS frágeis (respeitando eventuais regras adicionais documentadas no projeto).
- **Navegação relativa** à `baseURL` (`page.goto('/caminho')`). Sem URL absoluta hardcoded.
- **Sem espera fixa.** Nada de `waitForTimeout`. A espera é feita pelas ações e asserções auto-waiting do Playwright.
- **Asserção do Então no spec**, com o valor exato observado na tela. Texto visto na tela e ausente na especificação entra no resumo como observação.
- **Isolamento de dados.** Use identificadores exclusivos por teste; em listas/catálogos compartilhados, assira o item do próprio teste em vez de contagem total ou posição fixa.
- **Nada escondido.** Sem `test.skip`, sem `test.only`, sem aumentar `retries` e sem comentar asserção para o teste passar.

## O que esta skill nunca faz

- Escrever ou alterar Gherkin (isso é a skill `gherkin-qa-design`).
- Executar o cenário como prova manual de aceite com relatório Passou/Falhou/Bloqueado e PNG em `output/` (isso é a skill `qa-test-executor`).
- Refatorar teste ou Page Object que não faz parte do pedido.
- Alterar credenciais, connection strings, URLs, `playwright.config.*`, `package.json` ou instalar dependências novas sem autorização explícita.
- Expor senhas, tokens ou connection strings no código gerado ou no resumo.
- Declarar que um teste passou sem tê-lo executado com sucesso.
