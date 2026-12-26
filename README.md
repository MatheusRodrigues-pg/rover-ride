# Rover Ride — Automação de Testes com Playwright

Suíte de especificações e testes automatizados E2E para o totem de autoatendimento **Rover Ride**, estruturada com Playwright.

## Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS recomendada)
- [Yarn](https://yarnpkg.com/)

## Instalação

1. Instale as dependências do projeto:

   ```bash
   yarn install
   ```

2. Instale os navegadores do Playwright:

   ```bash
   npx playwright install
   ```

3. Configure as variáveis de ambiente locais (opcional):

   ```bash
   cp .env.example .env
   ```

## Como rodar a suíte

- **Listar os testes disponíveis:**

  ```bash
  npx playwright test --list
  ```

- **Executar todos os testes:**

  ```bash
  npx playwright test
  ```

- **Executar em modo interativo (UI Mode):**

  ```bash
  npx playwright test --ui
  ```

- **Executar em modo headed (navegador visível):**

  ```bash
  npx playwright test --headed
  ```

- **Visualizar o relatório HTML:**

  ```bash
  npx playwright show-report
  ```

## Documentação

- [Arquitetura da suíte](docs/arquitetura.md)
- [Especificações do Kiosk (Etapa 1)](docs/kiosk/README.md)
- [Requisitos do sistema](docs/requirements.md)
- [Modelo de dados](docs/schemas.md)
