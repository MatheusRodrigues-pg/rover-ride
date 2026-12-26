# Divergências e lacunas no projeto — não assumir

Em repositórios reais, é comum existir diferença entre a documentação de arquitetura, o `playwright.config.*` e arquivos legados. A regra geral é: **código novo segue a arquitetura documentada (ou o padrão mais recente do projeto); código legado não é refatorado fora do pedido; onde houver lacuna sem resposta no repositório, pergunte.**

## `expect` dentro de Page Objects legados

Se o projeto tiver Page Objects antigos contendo `expect`:
- Em código novo, mantenha as asserções do **Então** no spec.
- Não mova nem refatore os `expect` de Page Objects antigos fora do escopo do pedido.
- Ao reutilizar um método legado que já faz a asserção, não duplique o mesmo `expect` no spec.

## Estratégia de limpeza de massa

- Siga a estratégia de limpeza adotada pelo repositório (ex.: limpeza antes da ação, `beforeEach`, `afterEach` ou fixture teardown). Não misture uma segunda estratégia diferente sem pedido.
- Durante a **descoberta de tela** com Playwright MCP, se você criar algum registro temporário que não faz parte do spec, limpe-o antes de fechar a aba.

## Formatos de dados e identificadores

- Se houver divergência entre mensagens de validação, documentação e exemplos de IDs/códigos no repositório, não invente geradores ou regras de regex por conta própria.
- Copie o formato comprovadamente aceito pelos testes de sucesso existentes no projeto, variando apenas o sufixo para garantir exclusividade.

## `baseURL` ou `projects` ambíguos

- Não altere `baseURL` nem `projects` no `playwright.config.*` por conta própria.
- Navegue sempre com caminhos relativos (`page.goto('/rota')`).
- Se não ficar claro qual `project` ou `baseURL` usar, pergunte antes de executar.

## Helpers de banco ou API ausentes

- Se o cenário exigir semear uma entidade que não possui helper de insert/seed nem schema/contrato confirmado no repositório, **não invente colunas, tabelas nem payloads**. Registre a pendência e pergunte.

## Locators legados fora do padrão

- Se um arquivo antigo usar seletores CSS frágeis, `getByText` solto ou XPath, não o refatore fora do escopo e **não copie** o padrão para código novo.
- Se um elemento novo não tiver papel, rótulo, placeholder nem `data-testid` estável, registre como observação de testabilidade no resumo.

## Timeouts e configurações especiais legadas

- Não transforme timeouts manuais pontuais de testes antigos em padrão para testes novos.
- Não habilite opções comentadas no `playwright.config.*` (como `webServer`, `dotenv`, `storageState`) nem instale/ative dependências não utilizadas na suíte sem pedido explícito.

## Estilo de código inconsistente

- Se o repositório misturar aspas simples/duplas ou uso de ponto e vírgula, copie o estilo do arquivo que está editando (ou dos arquivos irmãos do mesmo módulo). Não reformate arquivos inteiros fora do escopo.

## Credenciais e segredos

- Reutilize as credenciais de teste já presentes na suíte/ambiente do projeto.
- Nunca copie senhas, tokens ou connection strings para resumos, comentários ou documentação.
