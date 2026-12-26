# Massa de teste

Pré-condições de dados devem ser preparadas pelo mecanismo mais rápido e confiável já adotado pelo projeto (helper de banco, endpoint/API de seed, fixture de dados), evitando fluxos longos de UI quando não fazem parte do **Quando**.

## Antes de criar ou usar massa

1. Inspecione os helpers de dados/banco/API já existentes no repositório (ex.: `support/db.ts`, `support/api.ts`, `fixtures/`, `factories/`).
2. Verifique os tipos/interfaces de domínio existentes e quais operações (insert, clean, delete, seed) já estão disponíveis.
3. Observe como os specs existentes fazem limpeza (antes da ação, via `beforeEach`, `afterEach` ou teardown de fixture) e siga o mesmo padrão.

## Regras

1. **Identificador exclusivo.** Procure no repositório antes de escolher IDs, códigos, e-mails ou slugs. Não reutilize identificadores usados por outros specs.
2. **Isolamento total.** Cada teste deve preparar o próprio estado sem depender da execução nem da ordem de outro teste.
3. **Dados coerentes com o domínio.** Para campos que não estão sendo variados pelo cenário, reaproveite valores válidos já aceitos pelo projeto ou vistos na tela. Não invente códigos/opções de select sem ter conferido na interface ou no código.
4. **Listas e catálogos compartilhados.** Assira o item criado/semeado pelo próprio teste (pelo identificador ou título único), nunca a contagem total de registros do ambiente nem uma posição fixa na lista.
5. **Não altere infraestrutura de dados.** Não modifique connection strings, credenciais, variáveis de ambiente ou dados fixos de outros specs.
6. **Não introduza bibliotecas ou padrões fora do escopo.** Só use geradores (como `@faker-js/faker`), factories novas ou `storageState` se o projeto já os adotar ou se o usuário pedir explicitamente.

Se faltar uma operação que se encaixa diretamente nos helpers e schemas já conhecidos no projeto, estenda o helper no mesmo estilo e registre no resumo. Se o schema, tabela, coluna ou contrato de API não estiver confirmado no repositório, **pergunte antes de improvisar**.
