# Diagnóstico de falhas

Use ao rodar um teste recém-escrito e no modo `corrigir`.

## Onde olhar

1. A mensagem de erro no terminal: arquivo, linha, locator, esperado e recebido.
2. Artefatos em `test-results/` do teste que falhou (screenshots, vídeos e traces conforme configurado no `playwright.config.*`).
3. Relatório HTML do Playwright, se habilitado: `npx playwright show-report`.
4. Se a causa ainda não estiver clara, reproduza o caminho passo a passo com o Playwright MCP. Feche a aba ao terminar.

Não altere `trace`, `screenshot`, `retries` nem `reporter` no `playwright.config.*` sem pedido explícito.

## Classifique antes de editar

| Causa | Sinais | O que fazer |
|---|---|---|
| **Locator** | Elemento ausente, locator ambíguo (strict mode violation), papel ou nome acessível mudou | Ajuste o locator no Page Object seguindo a ordem de prioridade |
| **Sincronização** | Passa às vezes; ação ocorre antes da tela estabilizar | Espere pelo estado visível na ação ou na asserção web-first. Sem `waitForTimeout` |
| **Dados** | ID duplicado, registro ausente, sobra de outra execução ou colisão entre testes | Garanta ID exclusivo e limpeza/preparação atômica seguindo o padrão do projeto |
| **Ambiente** | Aplicação offline na `baseURL`, banco/API inacessível, navegador não instalado (`Executable doesn't exist`) | Não mude teste, URL nem connection string. Entregue como "não executado" com a mensagem exata. Só rode `npx playwright install` com autorização de quem pediu |
| **Produto** | A tela diverge do **Então** de forma consistente e reproduzível | Não altere asserção, texto esperado nem título. Deixe o teste falhando e reporte esperado vs. observado |

## Correção e validação de estabilidade

- Corrija uma causa por vez e rode novamente o arquivo (no `--project` certo, se houver) após cada ajuste.
- Nunca altere asserção, valor esperado ou título para forçar aprovação.
- Nunca use `test.skip`, `test.only`, `retries` ou comentários para esconder falhas.
- Para confirmar estabilidade (especialmente em testes instáveis ou recém-criados), execute o arquivo isolado em série:

```bash
npx playwright test <caminho/do/arquivo.spec.ts> --repeat-each=3 --workers=1
```

*(Adicione `--project=<project>` se o `playwright.config.*` usar projects.)*

> Nota: repetir o mesmo teste em paralelo com o mesmo identificador de massa pode causar colisão no banco/API; isso não caracteriza instabilidade do teste, por isso a checagem de repetição usa `--workers=1`.

- Se a causa não ficar conclusiva, entregue as evidências coletadas e as hipóteses sem editar o código no escuro.
