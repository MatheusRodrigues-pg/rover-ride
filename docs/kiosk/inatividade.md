# Especificação: Continuidade, inatividade e recuperação de falhas

**Origem:** `requirements.txt` — Rover Ride (RF-39 a RF-46)

**Funcionalidade:** Continuidade, inatividade e recuperação de falhas no atendimento  
**Como** cliente usando um totem compartilhado, **eu quero** acompanhar meu progresso, recomeçar quando quiser e ter minha sessão encerrada se eu me afastar, **para que** meus dados fiquem protegidos e eu consiga concluir ou reiniciar o atendimento com clareza.

## Caminho principal

**Cenário:** Exibir indicador de progresso nas etapas da reserva e disponibilizar a opção Recomeçar exceto no recibo  
*Regra de origem: RF-39, RF-40*  
**Quando** eu avanço pelas etapas da reserva (Rover, Diárias, Seus dados e Recibo)  
**Então** o progresso atual é indicado entre as quatro etapas  
**E** a opção "Recomeçar" fica disponível durante a navegação, exceto na exibição do recibo

**Cenário:** Exibir aviso de inatividade após 75 segundos sem interação  
*Regra de origem: RF-41*  
**Dado** que eu estou em uma etapa ativa de preenchimento da reserva  
**Quando** eu fico 75 segundos sem interagir  
**Então** o totem pergunta "Ainda está aí?" e inicia uma contagem de 15 segundos

**Cenário:** Retomar o atendimento durante a contagem de inatividade  
*Regra de origem: RF-42*  
**Dado** que eu estou em uma etapa de preenchimento com dados informados  
**E** o aviso "Ainda está aí?" está sendo exibido durante a contagem de 15 segundos  
**Quando** eu opto por retomar o atendimento  
**Então** o aviso é encerrado e eu continuo na mesma etapa com meus dados preservados

**Cenário:** Recomeçar imediatamente a partir do aviso de inatividade  
*Regra de origem: RF-42*  
**Dado** que o aviso "Ainda está aí?" está sendo exibido durante a contagem de 15 segundos  
**Quando** eu opto por recomeçar imediatamente  
**Então** o totem retorna à tela inicial

## Exceções e casos limite

**Cenário:** Encerrar sessão e descartar dados não confirmados após expirar a contagem de inatividade  
*Regra de origem: RF-41, RF-43*  
**Dado** que eu preenchi dados de uma reserva ainda não confirmada  
**E** o aviso "Ainda está aí?" foi exibido após 75 segundos sem interação  
**Quando** os 15 segundos da contagem terminam sem resposta  
**Então** o totem retorna à tela inicial e descarta os dados não confirmados

**Cenário:** Não aplicar contagem de inatividade na tela inicial  
*Regra de origem: RF-44*  
**Dado** que o totem está na tela inicial  
**Quando** passam mais de 75 segundos sem interação  
**Então** nenhum aviso de inatividade é exibido e o totem permanece na tela inicial

**Cenário:** Apresentar recuperação amigável em caso de erro que impeça a continuidade  
*Regra de origem: RF-45*  
**Dado** que ocorre uma falha inesperada do sistema durante o atendimento  
**Quando** eu tento prosseguir com a operação  
**Então** o sistema explica o problema ocorrido  
**E** oferece opções para tentar novamente ou voltar ao início

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-39, RF-40 | Exibir indicador de progresso nas etapas da reserva e disponibilizar a opção Recomeçar exceto no recibo |
| RF-41 | Exibir aviso de inatividade após 75 segundos sem interação |
| RF-42 | Retomar o atendimento durante a contagem de inatividade; Recomeçar imediatamente a partir do aviso de inatividade |
| RF-43 | Encerrar sessão e descartar dados não confirmados após expirar a contagem de inatividade |
| RF-44 | Não aplicar contagem de inatividade na tela inicial |
| RF-45 | Apresentar recuperação amigável em caso de erro que impeça a continuidade |
| RF-46 | Pendente de critérios objetivos (ver P9 em `README.md`) |
