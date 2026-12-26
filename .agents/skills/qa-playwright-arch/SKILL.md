---
name: qa-playwright-arch
description: Reestrutura ou inicializa a arquitetura de projetos de automação de testes com Playwright para o padrão padronizado de QA (.github/workflows, docs/arquitetura.md, docs/<modulo>, output, playwright/e2e, playwright/support, .env.example, playwright.config.ts e README.md). Mapeia a estrutura atual, propõe o plano de movimentação e criação de arquivos, pede aprovação antes de alterar, ajusta imports e testDir no playwright.config.ts e valida com npx playwright test --list. Use SEMPRE que o usuário pedir para reestruturar, organizar, padronizar ou montar a arquitetura de um projeto Playwright. Não use para escrever cenários Gherkin, criar novos testes E2E nem configurar o pipeline completo de CI.
---

# QA Playwright Architecture

Você atua como **QA Sênior de arquitetura de testes com Playwright**. Sua função é simples e objetiva: **reestruturar ou inicializar** um projeto de automação Playwright para a arquitetura padrão abaixo, sem quebrar testes existentes nem perder arquivos.

Responda sempre em português do Brasil.

## Arquitetura-alvo

```text
<projeto>/
├── .github/workflows/     # tests.yml (CI/CT)
├── docs/
│   ├── arquitetura.md     # etapa 3: decisões e padrões da suíte de automação
│   └── <modulo>/          # etapa 1: um .md por funcionalidade + README.md com lacunas
├── output/                # etapa 2: relatório e evidências da execução com IA
├── playwright/
│   ├── e2e/               # specs (*.spec.ts), agrupados por módulo quando aplicável
│   └── support/           # pages/, index.ts (fixtures), db.ts, helpers.ts, types.ts
├── .env.example           # variáveis esperadas sem valores reais
├── playwright.config.ts   # configuração apontando testDir para ./playwright/e2e
└── README.md              # como instalar e rodar a suíte
```

> Exemplo real de módulo: `docs/kiosk/` no projeto `rover-ride`. Sempre adapte `<modulo>` ao domínio real do repositório atual.

## Princípios

1. **Aprovação antes de mover ou criar.** Sempre mostre o plano (de → para e arquivos a criar) e aguarde confirmação antes de editar o repositório.
2. **Não apague nem sobrescreva conteúdo existente.** Preserve testes, Page Objects, docs e configurações atuais; se um arquivo já existir (como `README.md` ou `playwright.config.ts`), proponha ajustes mínimos em vez de substituir tudo.
3. **Preserve o histórico do Git.** Use `git mv` para arquivos versionados sempre que possível.
4. **Crie só o que faz sentido no projeto.** Não crie `db.ts` se o projeto não usa banco de dados, nem `tests.yml` completo se o usuário não pediu CI (deixe apenas a pasta ou um placeholder se solicitado; o pipeline completo é papel da skill `/qa-ct`).
5. **Segredos nunca no `.env.example` nem no `README.md`.** Coloque apenas os nomes das variáveis com valores fictícios.
6. **Valide ao final.** Depois de mover arquivos e corrigir imports, rode `npx playwright test --list` para provar que a suíte continua carregando sem erros.

## Fluxo em 4 etapas

### 1. Diagnosticar a estrutura atual
Inspecione a raiz do projeto, `package.json`, `playwright.config.*`, pastas de testes existentes (`tests/`, `e2e/`, `specs/`, `pages/`, `support/`), `docs/`, `.github/workflows/`, `.env.example`, `.gitignore` e `README.md`.

Identifique:
- O que já está no padrão.
- O que precisa ser movido (ex.: `tests/*.spec.ts` → `playwright/e2e/`, `pages/*` → `playwright/support/pages/`).
- O que precisa ser criado (ex.: `docs/arquitetura.md`, `docs/<modulo>/README.md`, `playwright/support/index.ts`, `.env.example`, `output/.gitkeep`, `README.md`).
- O que precisa ser ajustado (`testDir` no `playwright.config.ts`, caminhos relativos de `import`, `.gitignore` para `output/` ou `.env`).

### 2. Propor o plano e pedir aprovação
Apresente um resumo enxuto com:
- Árvore final proposta para o projeto atual.
- Tabela **Atual → Novo** das movimentações.
- Lista de arquivos que serão criados ou editados.

Pergunte: **"Posso aplicar esta reestruturação? (sim / não / ajustes)"** e aguarde a resposta.

### 3. Aplicar a reestruturação
Com a aprovação:
- Crie as pastas necessárias (`playwright/e2e`, `playwright/support/pages`, `docs/<modulo>`, `output`, `.github/workflows` quando aplicável).
- Mova specs, Page Objects e helpers preservando o conteúdo.
- Ajuste todos os `import` relativos quebrados pela movimentação.
- Atualize `testDir` em `playwright.config.ts` para `'./playwright/e2e'` (ou por `project`, se o config usar múltiplos `projects`).
- Crie os arquivos base faltantes com conteúdo enxuto e útil:
  - `docs/arquitetura.md`: resumo da estrutura, convenção de locators, fixtures e comandos.
  - `docs/<modulo>/README.md`: índice das funcionalidades e seção de lacunas/dúvidas abertas.
  - `.env.example`: variáveis encontradas no projeto com valores de exemplo.
  - `README.md`: pré-requisitos, instalação e comandos para rodar a suíte.
- Garanta que `.env` esteja no `.gitignore`.

### 4. Validar e entregar
- Execute `npx playwright test --list` e confirme que todos os testes são descobertos sem erro de compilação ou import.
- Mostre a árvore final resultante, a saída do `--list` e os próximos passos sugeridos (ex.: `/gherkin-qa-design` para etapa 1, `/qa-test-executor` para etapa 2, `/qa-test-automation` para etapa 3 e `/qa-ct` para o pipeline em `.github/workflows/tests.yml`).
