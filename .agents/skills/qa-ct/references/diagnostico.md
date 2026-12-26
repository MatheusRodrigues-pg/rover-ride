# Diagnóstico do pipeline — Playwright no GitHub Actions

Leia o log do job que falhou **do fim para o começo** e copie a primeira linha de erro real (não o "Process completed with exit code 1"). A ordem de suspeita é: **variável → rede → ambiente alvo → teste/produto**.

## Sintoma → causa → correção

| Sintoma no CI | Causa provável | Correção | Responsável |
|---|---|---|---|
| `check-env`: variável/segredo ausente | variável ou segredo não cadastrado, ou nome diferente | conferir nomes em *Settings → Secrets and variables → Actions* (Variables vs Secrets) | usuário |
| `check-env`: recusa de conexão direta do Supabase | segredo com `db.<ref>.supabase.co` | trocar pela string do **Session pooler** (*Connect → Session pooler*) | usuário |
| `connect ENETUNREACH` ou `ENOTFOUND` no banco/serviço | endpoint só IPv6 (o runner não tem IPv6), firewall bloqueando IP do GitHub ou host digitado errado | usar endpoint IPv4 (ex.: Session pooler) ou liberar acesso de rede | usuário |
| `password authentication failed` / HTTP 401 na API | senha/token rotacionado ou segredo desatualizado | atualizar o Secret no GitHub Actions | usuário |
| `check-env`: `curl: (6)`, `(7)` ou `(22)` | ambiente alvo fora do ar, `BASE_URL` incorreta ou erro 4xx/5xx | abrir a URL no navegador, conferir deploy e `BASE_URL` | usuário |
| `curl: (22)` com HTTP 401/403 ou tela de login do provedor (ex.: Vercel/Cloudflare) no trace | `BASE_URL` aponta para preview protegido por autenticação | usar URL de ambiente acessível ou configurar bypass/headers esperados | usuário |
| Redirecionamento de login volta para `localhost` | URL do ambiente fora das *Redirect URLs* permitidas no provedor de auth | adicionar a `BASE_URL` na lista de URLs permitidas do provedor de auth | usuário |
| `browserType.launch: Executable doesn't exist` | cache de browser de outra versão do Playwright ou browser não instalado | conferir se a chave do cache usa o lockfile e se `playwright install` instala os browsers configurados nos `projects` | qa-ct |
| `yarn install --frozen-lockfile` / `npm ci` / `pnpm install --frozen-lockfile` falha | `package.json` e lockfile dessincronizados | rodar a instalação local e commitar o lockfile atualizado | usuário |
| `validate` falha em `--list` | import quebrado, erro de sintaxe ou variável obrigatória validada no import sem fallback no job `validate` | corrigir o teste ou ajustar variável fictícia no job `validate` | suíte / qa-ct |
| Passa no retry (`flaky` no relatório) | teste instável de verdade | **não** aumentar `retries`; baixar o artefato e abrir o trace da tentativa que falhou | correção de testes |
| Falha igual local e no CI, tela diferente do esperado | possível defeito do produto | confirmar com o trace e abrir bug/triagem | QA (triagem) |
| Página do job (*Summary*) sem resumo dos testes | config sem `@estruyf/github-actions-reporter` | propor o A6 no `/qa-ct --audit` | qa-ct |
| `Cannot find module '@estruyf/github-actions-reporter'` | reporter no config, mas `package.json` ou lockfile não commitados juntos | commitar os dois arquivos juntos | usuário |
| Artefato vazio ou sem `reports/html` | caminho do `reporter` diferente do `path` no upload | alinhar o `path` do `upload-artifact` ao `playwright.config` | qa-ct |
| Agendado nunca roda | `cron` em horário errado (é UTC), workflow fora da branch padrão, ou repo público há 60 dias sem commit | converter para UTC; conferir a branch padrão; reativar na aba *Actions* | usuário |
| Aviso `Node.js 20 is deprecated` no *Summary* | actions antigas (`@v4`) mirando Node 20 | atualizar para versões com `node24` (`checkout@v7`, `setup-node@v7`, `cache@v6`, `upload-artifact@v7`) | qa-ct |
| Job demora muito | `workers: 1` no CI, muitos browsers ou latência do ambiente | esperado se for latência; não alterar `workers` no YAML sem avaliar impacto na estabilidade | — |

## Passo a passo

1. **Ler o log** do job vermelho e classificar: infraestrutura (variável, rede, cache), ambiente alvo (fora do ar, preview, auth) ou teste/produto.
2. **Baixar o artefato** `playwright-regression-<n>` e abrir o trace do teste que falhou (`npx playwright show-trace` ou <https://trace.playwright.dev>).
3. **Reproduzir local** com as mesmas variáveis (`BASE_URL` do ambiente alvo no `.env`) antes de mudar o YAML.
4. **Uma mudança por vez** no workflow; rodar com **Run workflow** e conferir.
5. **Explicar cada decisão:** qual linha do log revela a causa, por que a correção resolve e por que evitar atalhos (aumentar `retries`, usar `continue-on-error`).

## O que nunca fazer

- Aumentar `retries` ou pôr `continue-on-error` para "estabilizar".
- Imprimir variáveis ou segredos no log para "ver se chegou".
- Mudar `timeout`, `workers` ou o config pelo YAML.
- Colar logs contendo senhas, tokens ou strings de conexão no chat sem mascarar.
