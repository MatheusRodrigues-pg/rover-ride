# Resumo do pipeline

- **Modo:** [`/qa-ct --go` (criar | ajustar) | diagnóstico]
- **Arquivo:** `.github/workflows/tests.yml`
- **Alvo:** [URL do ambiente alvo (`BASE_URL`) | `webServer` local]
- **Gerenciador e Playwright:** [Yarn / npm / pnpm] · `@playwright/test` [versão do lockfile]
- **Browsers:** [ex.: Chromium]
- **Agendamento:** [ex.: todo dia às 07:00 de Brasília · `0 10 * * *` UTC]

| Job | Roda em | O que faz |
|---|---|---|
| `validate` | `push` e `pull_request` | lista os testes, sem navegador e sem segredos |
| `check-env` | `schedule` e `workflow_dispatch` | confere variáveis/segredos e valida disponibilidade do ambiente alvo |
| `regression` | `schedule` e `workflow_dispatch` | roda a suíte Playwright; resumo dos testes na página do job; artefato `playwright-regression-<n>` sempre |

## Cadastrar em *Settings → Secrets and variables → Actions*

| Nome | Tipo | Valor |
|---|---|---|
| `BASE_URL` | Variable | URL do ambiente alvo |
| `[outros segredos do projeto]` | Secret | [descrição sem valor real] |

## Primeira execução

1. Commit e push (roda só o `validate`).
2. Aba *Actions* → **Testes contínuos** → **Run workflow**.
3. No fim, leia o resumo dos testes na página do job. Para investigar uma falha, baixe o artefato `playwright-regression-<n>` e abra `reports/html/index.html` ou o trace.

- **Resultado:** [passou | falhou (produto) | falhou (infra, já corrigida) | não executado]

## Observações

- Pré-requisitos conferidos: [A1 `BASE_URL` · A2 sem URL fixa em `goto` · A3 segredos fora do código · A5 `.env` no `.gitignore` · A6 reporter]
- Caminhos dos relatórios: [reports/html e reports/junit.xml | outro]
- Resumo dos testes na página do job: [reporter `@estruyf/github-actions-reporter` no config | sem o reporter: rode o A6 do `/qa-ct --audit`]

## O que não foi feito

- [testes, `retries`/`workers`/`timeout`, cadastro de segredos, deploy, gate de PR, etc.]
