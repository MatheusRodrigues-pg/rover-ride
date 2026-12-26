# Auditoria do projeto — `/qa-ct --audit`

Confira os itens na ordem. Para cada um: **como conferir**, **por quê**, **o que propor** e **o que fica com o usuário**. Mostre os diffs com segredos mascarados (`postgresql://***`, `***`) e só aplique depois da aprovação.

O **Por quê** de cada item vai para o diagnóstico que o usuário lê: na tabela (uma frase) e antes de cada diff (o raciocínio completo, em linguagem simples). Ninguém aprova um ajuste sem saber o problema que ele resolve.

Os itens **A1, A2, A3 e A5** são pré-requisitos do `/qa-ct --go` (ou **N/A** quando o projeto não usa o recurso).

## A1 · `baseURL` vem de `BASE_URL`

**Como conferir:** `playwright.config.ts` (ou `.js`) usa `process.env.BASE_URL` no `baseURL` (no `use` global ou nos `projects`). Está em falta se o `baseURL` for um endereço fixo (ex.: `http://localhost:3000` ou uma URL fixa de homologação/sandbox).

**Por quê:** o endereço muda conforme o lugar onde a suíte roda: localhost na máquina, ambiente de homologação/sandbox e no CI. Com o endereço fixo, trocar de ambiente exige editar o config, e cedo ou tarde essa edição vai parar num commit. Lido da variável, o mesmo código roda em qualquer ambiente sem mudar uma linha. O valor padrão (ex.: `http://localhost:3000`) mantém o `npx playwright test` funcionando localmente para quem não criou o `.env`.

**Proposta:** uma constante no topo do config, usada no `use` compartilhado ou nos `projects`.

```ts
const baseURL = process.env.BASE_URL ?? 'http://localhost:3000'
```

```ts
use: {
  ...devices['Desktop Chrome'],
  baseURL,
},
```

Se o `baseURL` estava com uma URL fixa de staging/sandbox, essa URL vai para o `.env` (A5).

## A2 · Nenhuma URL completa em `goto`

**Como conferir:** procure na pasta de testes e page objects por `goto('http`, `goto("http`, `goto(\`http`, `localhost:` ou domínios fixos do ambiente.

**Por quê:** um `page.goto` com endereço completo ignora o `baseURL`. O teste fica preso a um ambiente sem avisar ninguém: no CI ele pode tentar abrir `localhost` (falhando com `ERR_CONNECTION_REFUSED`) ou, localmente, acertar o ambiente remoto por engano. Com o caminho relativo, o ambiente fica decidido num lugar só, o A1.

**Proposta:** trocar pelo caminho relativo, que o Playwright completa com o `baseURL`.

```ts
await this.page.goto(`/caminho/${id}`)
```

Não mexa em asserções de URL (`toHaveURL`) além do necessário para o caminho relativo, e não mude o que o teste faz. *(Se o teste precisa navegar intencionalmente para um domínio externo de terceiros, registre como exceção válida.)*

## A3 · Segredos e credenciais fora do código

**Como conferir:** procure em todos os arquivos versionados por strings de conexão (`postgresql://`, `postgres://`, `mysql://`, `mongodb://`, `mongodb+srv://`, `redis://`), senhas, chaves de API ou tokens hardcoded em arquivos de banco, fixtures, serviços ou testes. Se o projeto não usa banco nem credenciais externas, marque como **N/A**.

**Por quê:** credenciais no código vão para o Git e qualquer pessoa com acesso ao repositório (ou ao histórico dele) ganha acesso ao banco ou serviço. No CI, segredos só chegam como variáveis de ambiente vindas do GitHub Secrets, então o código precisa ler de `process.env` de qualquer jeito. A falha cedo (`throw` quando a variável falta) troca um erro de conexão ou autenticação confuso no meio de um teste por uma mensagem clara já na primeira linha.

**Proposta:** ler de `process.env` com validação logo na inicialização:

```ts
const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error('Defina DATABASE_URL (veja .env.example).')
```

No diff, sempre mascare o valor antigo (`'postgresql://***'` ou `'***'`).

**Atenção (fica com o usuário):** qualquer senha, token ou string de conexão que já foi commitada está **queimada**, porque continua no histórico do Git mesmo depois da correção. Tirar do código protege o futuro, não o passado. O usuário precisa:

1. rotacionar/trocar a senha ou chave no provedor (ex.: Supabase, banco, provedor de API);
2. preencher o novo valor no `.env` local (A5) e depois no Secret do GitHub (`/qa-ct --go`).
   *(Se o banco for Supabase, usar a string do **Session pooler** em vez da conexão direta `db.<ref>.supabase.co`, pois o GitHub Actions não tem IPv6.)*

Não reaproveite segredos antigos e não peça valores reais no chat.

## A4 · `.env` carregado pelo config

**Como conferir:** o topo do `playwright.config.ts` (ou `.js`) carrega o `.env` quando ele existe (via `process.loadEnvFile()` nativo do Node ou `dotenv` se o projeto já o tiver instalado).

**Por quê:** sem isso, as variáveis do A1 e do A3 só chegam ao Playwright se o usuário exportar cada uma à mão em todo terminal novo, e o jeito de exportar muda entre Bash, PowerShell e CMD. Carregado pelo config, basta o arquivo existir. O `process.loadEnvFile()` é nativo do Node, sem instalar dependências extras. O `existsSync('.env')` garante que no CI (onde não há `.env`, pois os valores vêm do workflow) o config não falhe.

**Proposta (preferencial, sem dependência extra):**

```ts
import { existsSync } from 'node:fs'

if (existsSync('.env')) process.loadEnvFile()
```

**Atenção:** `process.loadEnvFile()` exige **Node 20.12 ou mais novo**. Rode `node -v` antes de propor; se o Node local for mais antigo, avise o usuário para atualizar o Node (ou use `dotenv` apenas se já estiver no `package.json`).

## A5 · `.env` fora do Git e `.env.example` versionado

**Como conferir:** existe `.env.example` só com os nomes e valores fictícios, o `.gitignore` tem `.env`, e o `.env` local tem as variáveis necessárias ao projeto.

**Por quê:** o `.env` guarda credenciais de verdade, então nunca pode ir para o Git: é o A3 de novo, por outra porta. O `.env.example` é o contrário: vai para o Git, sem valores reais, para quem clonar o repositório saber exatamente quais variáveis preencher.

**Proposta:**

`.env.example` (versionado — adaptar às variáveis reais do projeto):

```env
BASE_URL=https://<ambiente-alvo>
# Incluir demais variáveis usadas pelo projeto, ex.:
# DATABASE_URL=postgresql://usuario:senha@host:5432/banco
```

`.env` (local, fora do Git — criar só se não existir):

```env
BASE_URL=<URL do ambiente que estava no config, ou http://localhost:3000>
# Variáveis sensíveis com marcador de exemplo, nunca com senha antiga:
# DATABASE_URL=COLE_AQUI_SUA_STRING_DE_CONEXAO
```

`.gitignore`: acrescentar `.env`.

Se o `.env` já existir, não sobrescreva: só diga quais nomes faltam (sem exibir valores). Se o projeto usar Supabase e o `DATABASE_URL` local contiver `@db.` e `.supabase.co`, avise (**Atenção**) para usar a string do Session pooler no CI.

## A6 · Relatórios: terminal, pasta conhecida e resumo no GitHub

**Como conferir:** o `reporter` tem `list`, `html` em `reports/html`, `junit` em `reports/junit.xml` e `@estruyf/github-actions-reporter`, o `package.json` tem `@estruyf/github-actions-reporter` em `devDependencies` com versão fixa, e `.gitignore` ignora `reports/`.

**Por quê:** cada reporter tem uma função:
- `list`: imprime cada teste e seu resultado no terminal e no log do CI.
- `html` em `reports/html` com `open: 'never'`: dá ao upload do pipeline um caminho fixo e evita que uma falha local abra um servidor HTTP prendendo o terminal.
- `junit`: formato padrão lido por ferramentas de CI e gestão de testes, publicado no artefato.
- `@estruyf/github-actions-reporter`: escreve o resumo dos testes na aba *Summary* do job no GitHub Actions (totais, seções recolhíveis por arquivo via `useDetails: true`, testes *flaky* marcados e mensagem de erro com link para a linha via `showError: true`), sem precisar baixar artefato nem dar permissões extras no workflow. Rodando local, não faz nada.
- **Versão fixa** (`-E`): evita que uma atualização automática mude o comportamento do pipeline sem revisão.
- `reports/` no `.gitignore`: é saída gerada a cada execução, não código.

**Proposta:** instalar com o gerenciador de pacotes do projeto usando versão fixa:

- Yarn: `yarn add -D -E @estruyf/github-actions-reporter@<versão>`
- npm: `npm install -D -E @estruyf/github-actions-reporter@<versão>`
- pnpm: `pnpm add -D -E @estruyf/github-actions-reporter@<versão>`

```ts
reporter: [
  ['list'],
  ['html', { outputFolder: 'reports/html', open: 'never' }],
  ['junit', { outputFile: 'reports/junit.xml' }],
  ['@estruyf/github-actions-reporter', { title: 'Regressão Playwright', useDetails: true, showError: true }],
],
```

E acrescentar `reports/` no `.gitignore`.

Lembre o usuário de commitar `package.json` e o lockfile juntos (o CI instala com lock congelado). Antes de propor, confira em `npm view @estruyf/github-actions-reporter version` e `time` a versão estável mais recente publicada há pelo menos duas semanas e diga qual escolheu.

Não ligue `prComment` nem `githubStorage` por padrão: eles pedem permissões de escrita no workflow.

## A7 · Evidência em toda falha, sem vídeo

**Como conferir:** no `use` do config:

| Configuração | Estado |
|---|---|
| `trace: 'retain-on-failure'` | OK |
| `trace: 'on'` | OK (sugestão opcional: `retain-on-failure`) |
| `trace: 'on-first-retry'`, `'off'` ou ausente | Falta |
| `screenshot: 'only-on-failure'` | OK |
| `video` ausente ou `'off'` | OK |
| `video` com qualquer outro valor | Falta |

**Por quê:**
- **`trace`:** é a evidência principal (tela antes/depois de cada ação, DOM, rede, console e linha do teste). Com `on-first-retry`, ele só é gravado na retentativa — localmente `retries` costuma ser 0, então nunca existe. `on` já resolve; `retain-on-failure` grava igual e apaga o trace dos testes que passaram, deixando `test-results/` e o artefato do CI menores.
- **`screenshot: 'only-on-failure'`:** imagem do estado final da falha, visível direto no relatório HTML sem abrir o trace.
- **`video: 'off'`:** o trace já mostra cada ação quadro a quadro; gravar vídeo consome CPU e disco em **todos** os testes (mesmo com `retain-on-failure`, que só apaga depois) para entregar menos informação que o trace.

**Proposta:**

```ts
use: {
  /* Evidência só das falhas. Sem vídeo: o trace já tem a tela de cada ação. */
  trace: 'retain-on-failure',
  screenshot: 'only-on-failure',
  video: 'off',
},
```

Se acima do `trace` estiver o comentário padrão do template do Playwright (`Collect trace when retrying the failed test…`), troque pelo comentário acima para não enganar quem lê.

Com `trace: 'on'`, o item é **OK**: não proponha diff. Só cite na coluna *Por quê* que `retain-on-failure` deixa o artefato menor, e aplique só se o usuário pedir.

Não mexa em `retries`, `workers`, `timeout` nem `forbidOnly`: eles mudam o resultado da suíte, não a evidência.

## Depois de aplicar

1. `npx playwright test --list` precisa listar os testes sem erro (prova que o config e os imports carregam).
2. Se as variáveis do `.env` já estiverem preenchidas, ofereça rodar a suíte e mostre o resultado real.
3. Próximo passo: **`/qa-ct --go`**.
