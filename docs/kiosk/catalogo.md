# Especificação: Início e catálogo de rovers

**Funcionalidade:** Início e catálogo de rovers  
**Como** cliente no totem do Rover Ride, **eu quero** conhecer a frota disponível e iniciar minha jornada, **para que** eu possa escolher um rover para alugar ou consultar minha reserva.

## Caminho principal

**Cenário:** Exibir a tela inicial do totem  
*Regra de origem: Visão geral; RF-01, RF-02, RF-03*  

**Quando** eu acesso a tela inicial do totem  
**Então** eu vejo a identidade "Rover Ride", uma imagem de destaque e o slogan "A Lua é grande demais para ir a pé."  
**E** tenho disponíveis as ações para iniciar uma locação e para consultar minha reserva sem precisar fazer login

**Cenário:** Listar rovers ordenados por diária crescente com desempate por código e distinção de disponibilidade  
*Regra de origem: RF-04, RF-05, RF-06, RF-07, RF-08*  

**Dado** que existem rovers cadastrados com diferentes valores de diária, incluindo dois modelos com a mesma diária e um rover indisponível  
**Quando** eu consulto o catálogo de rovers  
**Então** todos os rovers são exibidos em uma única lista sem divisão por categorias  
**E** a lista está ordenada pelo menor valor de diária, usando o código do rover como desempate  
**E** cada rover exibe foto ou ilustração, modelo, número de lugares e autonomia  
**E** os rovers disponíveis mostram o valor da diária e permitem seleção  
**E** o rover indisponível permanece visível identificado como "Indisponível", sem valor de diária e sem permitir seleção

## Exceções e casos limite

**Cenário:** Informar quando não houver rovers cadastrados  
*Regra de origem: RF-09*  

**Dado** que não há rovers cadastrados na frota  
**Quando** eu consulto o catálogo de rovers  
**Então** eu sou informado de que não há rovers cadastrados

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-01, RF-02, RF-03 | Exibir a tela inicial do totem |
| RF-04, RF-05, RF-06, RF-07, RF-08 | Listar rovers ordenados por diária crescente com desempate por código e distinção de disponibilidade |
| RF-09 | Informar quando não houver rovers cadastrados |
| Todos os rovers indisponíveis | Lacuna registrada (ver P11 em `README.md`) |
