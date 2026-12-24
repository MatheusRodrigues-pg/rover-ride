# Especificação: Recibo da reserva

**Origem:** `requirements.txt` — Rover Ride (RF-25 a RF-31, RF-44; Seção 4.1)

**Funcionalidade:** Recibo da reserva  
**Como** cliente que acabou de confirmar uma reserva, **eu quero** visualizar o comprovante com meu código de confirmação e encerrar o atendimento com segurança, **para que** eu possa apresentar o código na retirada do rover sem expor meus dados sensíveis.

## Caminho principal

**Cenário:** Exibir recibo completo após confirmação da reserva sem expor e-mail nem data de nascimento  
*Regra de origem: RF-25, RF-26, RF-27, RF-28, RF-29, Seção 4.1*  
**Dado** que eu acabei de confirmar uma reserva de 2 diárias para um rover de 150,00 USD com nome "Maria Silva", e-mail "maria@exemplo.com", passaporte "AB12345" e data de nascimento "10/05/1995"  
**Quando** o recibo da reserva é apresentado no totem  
**Então** eu vejo a mensagem "Reserva confirmada!"  
**E** o recibo exibe data e hora da reserva, código de confirmação, identificação do rover, 2 diárias, valor unitário de 150,00 USD, total de 300,00 USD e a informação "Pagamento na retirada"  
**E** meu nome "Maria Silva" e meu passaporte "AB12345" aparecem sob o rótulo "Piloto"  
**E** meu e-mail e minha data de nascimento não são exibidos no recibo  
**E** sou orientado a apresentar o código da reserva no momento da retirada

**Cenário:** Concluir o atendimento manualmente a partir do recibo  
*Regra de origem: RF-30*  
**Dado** que o recibo da minha reserva confirmada está sendo exibido  
**Quando** eu concluo o atendimento  
**Então** o totem retorna à tela inicial

**Cenário:** Encerrar automaticamente a exibição do recibo após 60 segundos  
*Regra de origem: RF-31, RF-44*  
**Dado** que o recibo da minha reserva confirmada está sendo exibido  
**Quando** passam 60 segundos sem que eu conclua o atendimento  
**Então** a exibição do recibo é encerrada automaticamente e o totem retorna à tela inicial

## Exceções e casos limite

**Cenário:** Manter o valor original da diária no recibo após alteração posterior de preço do rover  
*Regra de origem: Seção 4.1*  
**Dado** que eu tenho uma reserva confirmada para um rover cuja diária era de 100,00 USD por 2 diárias  
**Quando** o valor da diária desse rover é alterado para 180,00 USD no cadastro e eu visualizo o recibo da minha reserva  
**Então** o recibo mantém a diária de 100,00 USD e o total de 200,00 USD

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-25 a RF-29 | Exibir recibo completo após confirmação da reserva sem expor e-mail nem data de nascimento |
| RF-30 | Concluir o atendimento manualmente a partir do recibo |
| RF-31, RF-44 | Encerrar automaticamente a exibição do recibo após 60 segundos |
| Seção 4.1 (preço congelado) | Manter o valor original da diária no recibo após alteração posterior de preço do rover |
| Formato do código de confirmação | Lacuna registrada (ver P10 em `README.md`) |
