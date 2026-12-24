# Especificação: Escolha das diárias

**Origem:** `requirements.txt` — Rover Ride (RF-10 a RF-15; Seções 2, 4.1 e 4.2)

**Funcionalidade:** Escolha das diárias  
**Como** cliente, **eu quero** conferir a ficha técnica do rover escolhido e definir quantas diárias desejo, **para que** eu saiba o valor total antes de informar meus dados.

## Caminho principal

**Cenário:** Apresentar detalhes do rover com 1 diária como escolha inicial  
*Regra de origem: RF-10, RF-12*  
**Dado** que o rover "Lunar Explorer" está disponível com diária de 100,00 USD  
**Quando** eu seleciono o rover "Lunar Explorer" sem uma quantidade de diárias previamente definida  
**Então** eu vejo a foto, o modelo, a descrição e a ficha técnica com lugares, autonomia, tipo de cabine e velocidade máxima  
**E** a opção de 1 diária é assumida como escolha inicial com total de 100,00 USD

**Esquema do Cenário:** Calcular e atualizar o resumo financeiro para os valores válidos de diárias (valores-limite)  
*Regra de origem: RF-11, RF-13, Seções 4.1 e 4.2*  
**Dado** que eu estou definindo as diárias de um rover disponível com diária de 125,50 USD  
**Quando** eu escolho <diarias> diárias  
**Então** o resumo financeiro é atualizado para <total> USD

**Exemplos:**

| diarias | total | fronteira |
|---|---|---|
| 1 | 125,50 | limite mínimo válido |
| 2 | 251,00 | valor intermediário válido |
| 3 | 376,50 | limite máximo válido |

**Cenário:** Permitir retornar ao catálogo antes de informar os dados  
*Regra de origem: RF-14*  
**Dado** que eu estou na escolha das diárias de um rover disponível  
**Quando** eu opto por voltar ao catálogo  
**Então** eu retorno à listagem de rovers

## Exceções e casos limite

**Esquema do Cenário:** Assumir 1 diária como escolha inicial quando nenhuma opção válida tiver sido definida (valores-limite fora da faixa)  
*Regra de origem: RF-12, Seção 4.2*  
**Dado** que o rover "Lunar Explorer" está disponível com diária de 100,00 USD  
**Quando** eu acesso a escolha de diárias com a opção inválida <diarias_invalida>  
**Então** o sistema considera 1 diária como escolha inicial com total de 100,00 USD

**Exemplos:**

| diarias_invalida | fronteira |
|---|---|
| 0 | logo abaixo do mínimo |
| 4 | logo acima do máximo |

**Cenário:** Impedir continuação quando o rover não existir ou não estiver mais disponível  
*Regra de origem: RF-15*  
**Dado** que um rover deixou de estar disponível ou não existe mais no sistema  
**Quando** eu tento acessar a escolha de diárias desse rover  
**Então** eu sou informado de que o rover não está disponível  
**E** recebo opções para voltar ao catálogo ou retornar ao início

## Cenários baseados em hipótese

**Cenário:** Atualizar o resumo ao voltar e alterar a quantidade de diárias antes da confirmação  
*Hipótese a validar: decorre de RF-13, RF-14 e RF-16 (Seção 2 permite voltar às etapas anteriores antes de confirmar)*  
**Dado** que eu avancei para a etapa de identificação com 1 diária de um rover de 100,00 USD  
**Quando** eu volto para a etapa de diárias, altero para 3 diárias e avanço novamente  
**Então** o resumo da locação antes da confirmação apresenta 3 diárias e total de 300,00 USD

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-10, RF-12 | Apresentar detalhes do rover com 1 diária como escolha inicial; Assumir 1 diária... (0 e 4 diárias) |
| RF-11, RF-13, Seções 4.1 e 4.2 | Calcular e atualizar o resumo financeiro para os valores válidos de diárias |
| RF-14 | Permitir retornar ao catálogo antes de informar os dados; Atualizar o resumo ao voltar... (hipótese) |
| RF-15 | Impedir continuação quando o rover não existir ou não estiver mais disponível |
| Confirmação com diárias fora de 1–3 | Lacuna registrada (ver P12 em `README.md`) |
