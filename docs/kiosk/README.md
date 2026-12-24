# Especificações do Kiosk — Rover Ride (Etapa 1)

Especificações em Gherkin declarativo derivadas de `requirements.txt` (Rover Ride — totem de autoatendimento). Tudo o que não está definido no documento de requisitos fica registrado abaixo como lacuna ou pendência, sem invenção de regra.

## Índice de funcionalidades

| Arquivo | Escopo | Requisitos cobertos |
|---|---|---|
| [catalogo.md](./catalogo.md) | Tela inicial e catálogo de rovers | RF-01 a RF-09 |
| [diarias.md](./diarias.md) | Ficha técnica e escolha de 1, 2 ou 3 diárias | RF-10 a RF-15 |
| [dados-e-confirmacao.md](./dados-e-confirmacao.md) | Identificação do cliente, valores-limite, tabela de decisão e confirmação | RF-16 a RF-24; Seções 4.1 e 4.2 |
| [recibo.md](./recibo.md) | Comprovante da reserva, preço congelado e encerramento em 60s | RF-25 a RF-31; Seção 4.1 |
| [consulta.md](./consulta.md) | Consulta de reserva por código ou passaporte | RF-32 a RF-38; Seção 4.2 |
| [inatividade.md](./inatividade.md) | Progresso, Recomeçar, inatividade (75s + 15s) e erros | RF-39 a RF-46 |

## Lacunas e pendências (Três Amigos)

Itens que **não** viraram cenário afirmativo porque o `requirements.txt` não define o comportamento.

| # | Lacuna / pergunta | Por que importa | Referência | Quem decide |
|---|---|---|---|---|
| P1 | **Dúvida:** Ao voltar de *Seus dados* para *Diárias* ou *Rover* e avançar novamente, os dados pessoais já preenchidos devem ser mantidos ou limpos? | Define se o retorno preserva o formulário ou exige novo preenchimento. | Seção 2, RF-14 | Produto |
| P2 | **Dúvida:** Na validação de nome completo (3–120) e passaporte (5–30), espaços nas extremidades são removidos antes de contar o tamanho? Há restrição de caracteres (números no nome, símbolos no passaporte)? | Evita divergência na validação de entrada e na unicidade do passaporte. | Seção 4.2 | Produto e DEV |
| P3 | **Dúvida:** Qual critério define “e-mail com formato válido” (exige TLD como `.com`, limite de caracteres, espaços)? | Sem critério objetivo, DEV e QA podem validar regras diferentes. | Seção 4.2 | Produto e DEV |
| P4 | **Dúvida:** Qual fuso horário define a “data da reserva” para o cálculo dos 18 anos completos (UTC, Brasília ou relógio local do totem)? | Impacta clientes que completam 18 anos exatamente no dia da reserva. | RF-20, Seção 4.2 | Produto e DEV |
| P5 | **Dúvida:** Como uma reserva muda para `cancelled` se não há cancelamento no totem? Existe outro motivo além de reserva confirmada para um rover aparecer como “Indisponível” (ex.: manutenção)? | Define pré-condições de teste e estados possíveis do catálogo. | RF-08, Seção 4.1 | Produto |
| P6 | **Dúvida:** Acionar “Recomeçar” durante a jornada descarta os dados imediatamente ou solicita confirmação? | Evita perda acidental de dados ou divergência de fluxo. | RF-40 | Produto |
| P7 | **Dúvida:** Na consulta de reserva (RF-36), quando o recibo “Sua reserva” é exibido, vale o encerramento automático de **60 segundos** ou a regra geral de inatividade (**75s + 15s**)? | Altera diretamente o comportamento do temporizador na consulta. | RF-31, RF-36, RF-44 | Produto |
| P8 | **Dúvida:** O que acontece se a contagem de inatividade (75s/15s) vencer enquanto a confirmação ainda está sendo processada? | Risco de encerrar a tela enquanto a reserva é confirmada no servidor. | RF-22, RF-41 | Produto e DEV |
| P9 | **Critério não testável:** Quais resoluções/dimensões verticais de totem e critérios objetivos de toque validam o RF-46? | Permite transformar RF-46 em critério verificável. | RF-46 | Produto e Design |
| P10 | **Dúvida:** O código de confirmação tem formato padronizado (prefixo, tamanho, caracteres) e pode colidir com o formato de um passaporte? | Esclarece o caso de desempate da Seção 4.2 na consulta. | RF-26, Seção 4.2 | Produto e DEV |
| P11 | **Dúvida:** Quando existem rovers cadastrados mas **todos** estão indisponíveis, o catálogo mostra apenas os cartões marcados como “Indisponível” ou exibe também algum aviso adicional? | Diferencia o cenário de catálogo vazio (RF-09) de frota totalmente ocupada (RF-08). | RF-08, RF-09 | Produto |
| P12 | **Dúvida:** Se uma quantidade de diárias inválida (0 ou 4) chegar diretamente à etapa de confirmação, o sistema recusa a reserva ou corrige para 1 diária? | RF-12 define fallback para 1 diária na escolha inicial, mas não explicita o comportamento na submissão direta. | RF-12, Seção 4.2 | Produto e DEV |
| P13 | **Dúvida:** Na consulta, informar apenas espaços (`"   "`) impede a consulta (RF-33) ou retorna “Nenhuma reserva encontrada” (RF-37)? E o RF-33 bloqueia a ação ou exibe mensagem de validação? | Evita assumir comportamento não especificado para campo vazio/espaços. | RF-33, RF-34, RF-37 | Produto e DEV |
