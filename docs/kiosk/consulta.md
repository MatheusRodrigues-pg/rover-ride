# Especificação: Consulta de reserva

**Origem:** `requirements.txt` — Rover Ride (RF-32 a RF-38; Seção 4.2)

**Funcionalidade:** Consulta de reserva  
**Como** cliente, **eu quero** localizar minha reserva confirmada pelo código da reserva ou pelo meu passaporte, **para que** eu possa consultar meu recibo no totem.

## Caminho principal

**Esquema do Cenário:** Localizar reserva confirmada por correspondência exata ignorando maiúsculas, minúsculas e espaços nas extremidades (tabela de decisão)  
*Regra de origem: RF-32, RF-34, RF-35, RF-36, RF-38, Seção 4.2*  

**Dado** que existe uma reserva confirmada com código "RR-9001" e passaporte "BR12345"  
**Quando** eu consulto a reserva informando <termo_busca>  
**Então** eu vejo o recibo da minha reserva com o título "Sua reserva" e o mesmo conteúdo do recibo de confirmação  
**E** posso realizar uma nova busca ou encerrar o atendimento

**Exemplos:**

| termo_busca | criterio_coberto |
|---|---|
| RR-9001 | código exato |
| rr-9001 | código sem diferenciar maiúsculas/minúsculas |
| "  RR-9001  " | código com espaços nas extremidades |
| BR12345 | passaporte exato |
| br12345 | passaporte sem diferenciar maiúsculas/minúsculas |
| "  BR12345  " | passaporte com espaços nas extremidades |

**Cenário:** Priorizar o código da reserva quando o termo corresponder tanto a um código quanto a um passaporte  
*Regra de origem: Seção 4.2*  
**Dado** que existe uma reserva confirmada A com código "ABC12345"  
**E** existe outra reserva confirmada B com passaporte "ABC12345"  
**Quando** eu consulto a reserva informando "abc12345"  
**Então** o sistema apresenta o recibo da reserva A

## Exceções e casos limite

**Cenário:** Exigir preenchimento do termo antes de consultar  
*Regra de origem: RF-33*  
**Dado** que eu estou na consulta de reserva  
**Quando** eu tento consultar sem informar passaporte nem código da reserva  
**Então** a consulta não é executada

**Esquema do Cenário:** Não localizar reserva quando não houver correspondência exata confirmada (tabela de decisão)  
*Regra de origem: RF-34, RF-35, RF-37, Seção 4.2*  
**Dado** que existe uma reserva confirmada com código "RR-9001" e passaporte "BR12345"  
**E** existe uma reserva cancelada com código "RR-8888" e passaporte "BR99999"  
**Quando** eu consulto a reserva informando <termo_busca>  
**Então** eu vejo a mensagem "Nenhuma reserva encontrada"

**Exemplos:**

| termo_busca | condicao_coberta |
|---|---|
| RR-0000 | código inexistente |
| RR-90 | correspondência parcial de código |
| BR123 | correspondência parcial de passaporte |
| RR-8888 | código de reserva cancelada |
| BR99999 | passaporte de reserva cancelada |

## Rastreabilidade

| Regra | Cenários |
|---|---|
| RF-32, RF-34, RF-35, RF-36, RF-38 | Localizar reserva confirmada por correspondência exata... |
| Seção 4.2 (prioridade) | Priorizar o código da reserva quando o termo corresponder tanto a um código quanto a um passaporte |
| RF-33 | Exigir preenchimento do termo antes de consultar |
| RF-34, RF-35, RF-37 | Não localizar reserva quando não houver correspondência exata confirmada |
| Termo só com espaços, forma de bloqueio do RF-33 e timeout em "Sua reserva" | Lacunas registradas (ver P7 e P13 em `README.md`) |
