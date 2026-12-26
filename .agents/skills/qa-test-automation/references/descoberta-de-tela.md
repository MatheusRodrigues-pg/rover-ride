# Descoberta de tela com o Playwright MCP

O cenário diz o que acontece. A tela diz papel, nome acessível e texto. Descubra isso antes de criar qualquer locator novo.

A interação com a aplicação nesta etapa usa o Playwright MCP. Não substitua por `curl`, script ou outro navegador. Esta etapa não produz o relatório Passou/Falhou/Bloqueado nem PNG em `output/` — isso pertence à skill `qa-test-executor`.

## Procedimento

1. Confirme que a aplicação responde na `baseURL` configurada no `playwright.config.*` (ou na URL informada pelo usuário). Não altere `webServer` nem `baseURL` no config sem pedido explícito. Se a URL não responder, não invente a tela: siga só com Page Objects que já existem (se aplicável) ou entregue como "não executado" explicando o motivo.
2. Abra a rota inicial do cenário pelo Playwright MCP.
3. Leia o snapshot de acessibilidade de cada tela do caminho.
4. Execute as ações do **Quando** para observar o comportamento real e o resultado do **Então**.
5. Anote, por tela, o caminho relativo, os elementos relevantes e os locators na ordem de prioridade.
6. Feche a aba ao terminar e confirme o fechamento.

## Dados durante a descoberta

- Reutilize credenciais/usuários de teste já usados nos specs do repositório. Não invente contas novas nem exponha senhas.
- Não altere registros fixos usados por outros specs do repositório.
- Se precisar semear dados temporários para explorar uma tela, use um identificador exclusivo e remova o registro antes de fechar a aba, para não deixar lixo no ambiente.
- Não conclua operações destrutivas ou reais (como pagamentos reais ou envios externos) só para explorar.

## Prioridade de locators

Salvo se a documentação de arquitetura do projeto definir outra ordem explícita, siga esta prioridade:

| Prioridade | Locator | Quando usar |
|---|---|---|
| 1 | `getByRole(papel, { name })` | Botão, link, título, textbox, combobox, checkbox, spinbutton, alerta, dialog |
| 2 | `getByLabel(rótulo)` | Campo associado a `<label>` ou `aria-label` |
| 3 | `getByPlaceholder(texto)` | Campo identificado pelo placeholder quando não há rótulo acessível |
| 4 | `getByTestId(id)` | Quando os três anteriores não identificam o elemento de forma única e estável |

Evite `getByText` solto, XPath, subida no DOM (`/..`) e classes CSS acopladas a estilo. Se o projeto tiver exceções legadas em arquivos antigos, não as copie para código novo.

Se um elemento não tiver papel, rótulo, placeholder nem `data-testid` estável, registre isso como observação de testabilidade no resumo.

Quando a asserção depende de um estado (alerta, vazio, desabilitado, esgotado), confirme na tela que o estado oposto também existe, para garantir que a asserção não passe por acaso.
