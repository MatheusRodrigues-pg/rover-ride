# Page Objects

Siga a organização de Page Objects já existente no repositório (pasta, convenção de nomes, exportação e registro em fixtures).

## Onde criar e como registrar

Antes de criar um arquivo novo, verifique:

1. **Onde ficam os Page Objects** do módulo/domínio (ex.: `playwright/support/pages/`, `tests/pages/`, `e2e/pages/`).
2. **Componentes compartilhados:** só coloque um componente em `shared/` (ou pasta equivalente) quando mais de um módulo já o utiliza.
3. **Como os specs acessam os Page Objects:**
   - Se o projeto usa **fixture customizada** (ex.: `app`, `pages`, `pom` em `support/index.ts` ou `fixtures.ts`), registre o Page Object novo na fixture e não faça `new Pagina(page)` no spec.
   - Se o projeto instancia Page Objects diretamente nos specs, siga o mesmo padrão.

Ao completar um Page Object existente, acrescente apenas os locators ou métodos necessários, sem alterar o comportamento dos métodos atuais. Se precisar mudar comportamento existente, pergunte antes.

## Convenção de nomes

Siga o padrão do repositório. Na ausência de um padrão explícito:
- Tela/página: classe com sufixo `Page` e arquivo `<nome>.page.ts`.
- Componente reutilizável que não é uma tela completa (ex.: navbar, toast, modal): sem sufixo `Page` e sem `.page` no nome do arquivo.

## Forma do código novo

- Construtor recebe `page: Page`.
- Locators que o spec precisa asserir ou reutilizar ficam como propriedades `readonly`, inicializados no construtor.
- Ações do usuário são métodos que recebem os dados por parâmetro (`goto`, `login`, `submit`, `filterBy`, etc.).
- `goto` usa caminho relativo à `baseURL` (ex.: `await this.page.goto('/login')`).
- Sem URL absoluta, sem credencial fixa e sem massa de teste hardcoded dentro do Page Object.
- Sem `expect` em Page Object novo — a asserção do **Então** pertence ao spec.
- Sem `waitForTimeout`.
- Reutilize helpers de formatação/domínio que o projeto já oferece em vez de reimplementar lógica.
- Elementos dinâmicos que dependem de um identificador (ex.: card de item, linha de tabela) viram métodos que recebem o identificador e retornam um `Locator`. Nunca amarre o Page Object a um ID fixo.

Siga aspas, ponto e vírgula e indentação do arquivo que você está editando (ou dos arquivos vizinhos do mesmo módulo).

## O que não fazer

- Não mudar o padrão de acesso (fixture vs. instanciação) adotado pelo projeto.
- Não mover componentes de módulo para `shared/` sem que outro módulo os utilize.
- Não refatorar Page Objects antigos fora do escopo do cenário pedido.
- Não copiar locators frágeis (CSS/XPath) de código legado para código novo.
