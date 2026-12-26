# Arquitetura de Automação de Testes — Rover Ride

Este documento registra as decisões técnicas e os padrões da suíte de testes E2E com Playwright (Etapa 3).

## Estrutura de diretórios

```text
rover-ride/
├── .github/workflows/     # Pipeline de CI/CT (tests.yml)
├── docs/
│   ├── arquitetura.md     # Decisões e padrões da suíte de automação
│   ├── kiosk/             # Especificações Gherkin por funcionalidade + README.md com lacunas
│   ├── prompts/           # Prompts de apoio (ex.: execução com Playwright MCP)
│   ├── requirements.md    # Documento de requisitos do sistema
│   └── schemas.md         # Modelo de dados (PostgreSQL / Supabase)
├── output/                # Evidências e relatórios de execução exploratória / IA
├── playwright/
│   ├── e2e/               # Specs E2E (*.spec.ts), agrupados por módulo quando aplicável
│   └── support/           # Fixtures (index.ts), Page Objects (pages/) e utilitários
├── .env.example           # Variáveis de ambiente esperadas (sem segredos reais)
├── playwright.config.ts   # Configuração central do Playwright (testDir: ./playwright/e2e)
└── README.md              # Guia de instalação e execução da suíte
```

## Convenções de locators

Priorizar seletores resilientes e orientados ao comportamento do usuário, na seguinte ordem:

1. `getByRole()` (com `name` acessível)
2. `getByLabel()` / `getByPlaceholder()`
3. `getByText()`
4. `getByTestId()` (quando não houver semântica acessível estável)

Evitar seletores CSS/XPath acoplados à estrutura interna do DOM ou classes de estilização.

## Fixtures e organização de código

- **`playwright/support/index.ts`**: centraliza a extensão de `test` (`base.extend(...)`) e reexporta `expect`. Os arquivos `*.spec.ts` devem importar `test` e `expect` a partir de `../support` (ou caminho relativo equivalente) conforme as fixtures forem sendo adicionadas.
- **`playwright/support/pages/`**: encapsula interações e asserções de tela em Page Objects coesos por fluxo/página.
- **Utilitários opcionais (`db.ts`, `helpers.ts`, `types.ts`)**: criar sob demanda em `playwright/support/` apenas quando houver necessidade concreta (ex.: cliente de banco de dados ou tipos compartilhados).
- **Data de nascimento (`birthDateForAge`)**: todo teste ou factory que precise preencher/gerar uma data de nascimento a partir de uma idade deve usar `birthDateForAge(age)` em `playwright/support/helpers.ts` (evitando datas fixas que envelhecem com o tempo).

## Comandos úteis

```bash
# Listar todos os testes descobertos pelo Playwright
npx playwright test --list

# Executar toda a suíte em modo headless
npx playwright test

# Executar com navegador visível (headed)
npx playwright test --headed

# Abrir o relatório HTML da última execução
npx playwright show-report
```
