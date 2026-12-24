# Especificação: Identificação do cliente e confirmação da reserva

**Origem:** `requirements.txt` — Rover Ride (RF-16 a RF-24; Seções 4.1 e 4.2)

**Funcionalidade:** Identificação do cliente e confirmação da reserva  
**Como** cliente, **eu quero** conferir o resumo da locação, informar meus dados e confirmar minha reserva, **para que** o rover fique reservado em meu nome.

## Caminho principal

**Cenário:** Apresentar o resumo da locação antes da confirmação  
*Regra de origem: RF-16*  
**Dado** que eu escolhi um rover disponível de 150,00 USD por 2 diárias  
**Quando** eu avanço para a etapa de identificação  
**Então** eu vejo o resumo da locação com o rover escolhido, 2 diárias, valor por diária de 150,00 USD e total de 300,00 USD

**Cenário:** Confirmar reserva com dados válidos e normalizar o passaporte em letras maiúsculas  
*Regra de origem: RF-17, RF-18, RF-20, RF-21, RF-24, Seções 4.1 e 4.2*  
**Dado** que eu estou na etapa de identificação para um rover disponível  
**E** meu passaporte não possui outra reserva confirmada  
**Quando** eu confirmo a reserva informando nome completo válido, e-mail válido, passaporte "ab12345" e data de nascimento em formato DD/MM/AAAA compatível com 18 anos completos ou mais  
**Então** o passaporte é tratado em letras maiúsculas como "AB12345"  
**E** a reserva é confirmada e o recibo é apresentado diretamente no totem

**Cenário:** Permitir nova reserva quando rover e passaporte possuem apenas reserva anterior cancelada  
*Regra de origem: RF-21, Seção 4.1*  
**Dado** que o rover escolhido e meu passaporte estiveram associados apenas a uma reserva com situação cancelada  
**Quando** eu confirmo uma nova reserva com dados válidos  
**Então** a nova reserva é confirmada normalmente

## Exceções e casos limite — Valores-limite de campos e idade

**Esquema do Cenário:** Aceitar nome completo e passaporte exatamente nos limites válidos  
*Regra de origem: RF-17, Seção 4.2*  
**Dado** que eu estou na etapa de identificação para confirmar uma reserva de um rover disponível  
**Quando** eu confirmo informando nome completo com <tamanho_nome> caracteres, passaporte com <tamanho_passaporte> caracteres, e-mail válido e idade de 25 anos  
**Então** a reserva é confirmada

**Exemplos:**

| tamanho_nome | tamanho_passaporte | fronteira |
|---|---|---|
| 3 | 10 | mínimo válido de nome completo |
| 120 | 10 | máximo válido de nome completo |
| 20 | 5 | mínimo válido de passaporte |
| 20 | 30 | máximo válido de passaporte |

**Esquema do Cenário:** Recusar nome completo ou passaporte fora dos limites e preservar os demais dados  
*Regra de origem: RF-17, RF-19, Seção 4.2*  
**Dado** que eu estou na etapa de identificação para confirmar uma reserva de um rover disponível  
**Quando** eu tento confirmar informando nome completo com <tamanho_nome> caracteres, passaporte com <tamanho_passaporte> caracteres, e-mail válido e idade de 25 anos  
**Então** a reserva não é confirmada  
**E** o campo <campo_invalido> é indicado como incorreto  
**E** os demais dados preenchidos permanecem mantidos para correção

**Exemplos:**

| tamanho_nome | tamanho_passaporte | campo_invalido | fronteira |
|---|---|---|
| 0 | 10 | nome completo | obrigatório vazio |
| 2 | 10 | nome completo | logo abaixo do mínimo |
| 121 | 10 | nome completo | logo acima do máximo |
| 20 | 0 | passaporte | obrigatório vazio |
| 20 | 4 | passaporte | logo abaixo do mínimo |
| 20 | 31 | passaporte | logo acima do máximo |

**Esquema do Cenário:** Aceitar data de nascimento a partir de 18 anos completos na data da reserva  
*Regra de origem: RF-18, RF-20, Seção 4.2*  
**Dado** que eu estou na etapa de identificação para confirmar uma reserva de um rover disponível  
**Quando** eu confirmo informando dados pessoais válidos e data de nascimento correspondente a <condicao_idade>  
**Então** a reserva é confirmada

**Exemplos:**

| condicao_idade | fronteira |
|---|---|
| 18 anos completos exatamente na data da reserva | exatamente no limite mínimo |
| 18 anos e 1 dia na data da reserva | logo acima do limite mínimo |

**Esquema do Cenário:** Recusar data de nascimento abaixo de 18 anos completos ou inválida preservando os demais dados  
*Regra de origem: RF-18, RF-19, RF-20, Seção 4.2*  
**Dado** que eu estou na etapa de identificação para confirmar uma reserva de um rover disponível  
**Quando** eu tento confirmar informando dados pessoais válidos e data de nascimento correspondente a <condicao_data>  
**Então** a reserva não é confirmada  
**E** o campo de data de nascimento é indicado como incorreto  
**E** os demais dados preenchidos permanecem mantidos para correção

**Exemplos:**

| condicao_data | fronteira |
|---|---|
| 17 anos completos, faltando 1 dia para completar 18 anos | logo abaixo do limite mínimo |
| data inexistente no calendário | data inválida |
| data futura em relação à data da reserva | data inválida |
| data ausente | obrigatório vazio |

**Cenário:** Recusar confirmação com e-mail ausente ou em formato inválido preservando os demais dados  
*Regra de origem: RF-17, RF-19, Seção 4.2*  
**Dado** que eu estou na etapa de identificação para confirmar uma reserva  
**Quando** eu tento confirmar com e-mail em formato inválido e os demais dados válidos  
**Então** a reserva não é confirmada  
**E** o e-mail é indicado como incorreto  
**E** os demais dados preenchidos permanecem mantidos para correção

## Exceções e casos limite — Tabela de decisão e concorrência

**Esquema do Cenário:** Aplicar condições de disponibilidade do rover e unicidade do passaporte na confirmação (tabela de decisão)  
*Regra de origem: RF-21, RF-23, Seção 4.1*  
**Dado** que o rover escolhido está <estado_rover> e meu passaporte está <estado_passaporte>  
**Quando** eu tento confirmar a reserva com dados válidos  
**Então** o resultado da confirmação é <resultado>

**Exemplos:**

| estado_rover | estado_passaporte | resultado |
|---|---|---|
| disponível | sem reserva confirmada | reserva confirmada |
| ocupado por outra reserva confirmada | sem reserva confirmada | recusada com mensagem explicativa e dados mantidos |
| disponível | associado a outra reserva confirmada | recusada com mensagem explicativa e dados mantidos |
| ocupado por outra reserva confirmada | associado a outra reserva confirmada | recusada com mensagem explicativa e dados mantidos |

**Cenário:** Recusar confirmação quando o rover é reservado por outro cliente durante o preenchimento  
*Regra de origem: RF-21, RF-23, Seção 4.1*  
**Dado** que eu selecionei um rover disponível e preenchi meus dados válidos  
**E** antes da minha confirmação outro cliente confirma uma reserva para esse mesmo rover  
**Quando** eu tento confirmar minha reserva  
**Então** a operação é recusada com uma mensagem explicativa  
**E** meus dados preenchidos permanecem mantidos

**Cenário:** Impedir confirmações duplicadas enquanto a solicitação está em processamento  
*Regra de origem: RF-22*  
**Dado** que eu preenchi dados válidos para confirmar uma reserva  
**Quando** eu aciono a confirmação repetidamente enquanto a solicitação ainda está sendo processada  
**Então** apenas uma reserva é registrada

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-16 | Apresentar o resumo da locação antes da confirmação |
| RF-17, RF-18, RF-24 | Confirmar reserva com dados válidos...; Aceitar/Recusar limites de nome e passaporte; Recusar confirmação com e-mail... |
| RF-19, Seção 4.2 | Recusar nome completo ou passaporte fora dos limites...; Recusar data de nascimento...; Recusar confirmação com e-mail... |
| RF-20 | Aceitar data de nascimento a partir de 18 anos...; Recusar data de nascimento abaixo de 18 anos... |
| RF-21, RF-23, Seção 4.1 | Permitir nova reserva quando... cancelada; Aplicar condições de disponibilidade... (tabela de decisão); Recusar confirmação quando o rover é reservado por outro cliente... |
| RF-22 | Impedir confirmações duplicadas enquanto a solicitação está em processamento |
| Trim, caracteres aceitos, critério exato de e-mail e fuso horário | Lacunas registradas (ver P2, P3, P4 em `README.md`) |
