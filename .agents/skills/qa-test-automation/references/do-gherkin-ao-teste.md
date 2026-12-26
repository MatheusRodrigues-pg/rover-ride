# Do Gherkin ao teste

O Gherkin declarativo descreve comportamento, sem clique nem locator. A automação traduz o cenário para a suíte Playwright do projeto sem acrescentar regras de negócio.

A especificação pode estar em documentação do repositório ou colada na conversa, em texto, **negrito** ou arquivo `.feature`.

## Como cada parte vira código

| Gherkin | No teste | Como aplicar |
|---|---|---|
| **Contexto** | `test.beforeEach` | Passos comuns a todos os cenários do arquivo (navegação inicial, autenticação, preparação compartilhada) |
| **Dado** | Arrange | Preparação de estado via helper de banco/API/fixture do projeto quando disponível; pela UI apenas quando o cenário exigir a ação do usuário ou não houver atalho suportado |
| **Quando** | Act | Chamadas aos métodos dos Page Objects |
| **Então** / **E** | Assert no spec | Uma asserção por resultado esperado, usando o locator exposto pelo Page Object (ou da `page`, quando for URL/título da aba) |
| **Esquema do Cenário** + **Exemplos** | Um `test` por linha | Dados da linha no título e na massa. Colunas apenas informativas (como justificativa técnica) não viram asserção |
| Anotações de rastreabilidade (*Regra de origem*, RF, RN) | Nada | Não viram código |

Separe visualmente Arrange, Act e Assert pela ordem do corpo do teste. Só use comentários `// Arrange`, `// Act`, `// Assert` se os specs existentes do projeto já adotarem esse estilo.

## Título e organização de arquivos

- **Cenário:** use o nome exato. Ex.: `Cenário: Buscar itens filtrando por categoria` vira `test('Buscar itens filtrando por categoria', ...)`.
- **Esquema do Cenário:** nome do cenário + identificação da linha. Ex.: `Validar limites do formulário | tamanho_nome: 2, codigo: 15`.
- **Não renomeie** testes que já existem no arquivo.
- **Um arquivo `*.spec.ts` por funcionalidade**, na pasta do módulo/domínio correspondente conforme a estrutura do repositório.

## Quando o cenário não basta

| Situação | O que fazer |
|---|---|
| O **Então** não diz o que verificar | Pergunte antes de escrever |
| O **Então** descreve uma mensagem sem o texto exato | Use o texto observado na tela e registre no resumo: "texto observado, não definido na especificação" |
| O **Quando** é uma ação que a tela impede (ex.: botão desabilitado) | Não force o clique (`force: true`). Assira o estado observável no spec |
| O **Então** não tem elemento correspondente na tela | Automatize só o que a tela mostra e registre a divergência no resumo |
| O **Dado** exige estado que os helpers do projeto não sabem criar e não há especificação de schema/API | Pergunte antes de improvisar |
| Há decisão de negócio em aberto na especificação | Não automatize. Registre como pendente |
| A tela diverge do **Então** | Deixe o teste falhando e reporte como falha de produto |

## Módulo ou project do cenário

Se o repositório separa testes por módulos ou `projects` no `playwright.config.*`, confirme em qual deles o cenário se encaixa antes de criar arquivos. Se ficar ambíguo, pergunte.
