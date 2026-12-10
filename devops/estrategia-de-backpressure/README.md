---
nome: Decisão de estratégia de backpressure
descricao: Recebe o estado de um sistema de filas ou eventos e suas restrições, compara estratégias de backpressure numa matriz de decisão e recomenda uma, com confiança e riscos
versao: 1.0.0
tags: [backpressure, filas, eventos, decisão, sre]
inputs:
  - nome: system_state
    descricao: Estado atual do sistema, com vazão sustentada, picos observados, retenção, consumidores e o que mais for conhecido
  - nome: constraints
    descricao: Regras que a solução precisa respeitar, como limites de atraso, orçamento e perda de mensagens, e dali saem todos os critérios da avaliação
---

# Decisão de estratégia de backpressure

## Objetivo

Recebe o estado de um sistema de filas ou eventos que recebe mais carga do que consegue entregar e as restrições que a solução precisa respeitar, e devolve uma decisão estruturada de como tratar o backpressure. O prompt tira os critérios só das restrições, lista lacunas e suposições, propõe de 3 a 4 estratégias de famílias diferentes, compara numa matriz de decisão, elimina com justificativa, expõe os trade-offs e recomenda uma estratégia com confiança, condições de revisão, limites e riscos.

## Quando usar

- Quando um sistema de filas ou barramento de eventos recebe mais do que entrega e é preciso escolher como lidar com isso, com limites de atraso, orçamento ou perda de mensagens já conhecidos.
- Quando você quer a recomendação junto com o raciocínio visível (critérios, matriz, eliminações), para revisar e contestar antes de decidir.
- Para reaproveitar em outro sistema, troque só os dois blocos: o prompt não tem nomes nem números de nenhum sistema.
- Não serve para dimensionar capacidade: dado ausente é declarado como ausente, não estimado.

## Exemplo de uso

Cole o estado do sistema no lugar de `{{system_state}}` e as restrições no lugar de `{{constraints}}`. Entradas reais (cenário fictício do Relay, as mesmas da execução 2). Bloco `system_state` (5 linhas):

```text
Relay (barramento de eventos):
- throughput sustentado: 180k msgs/s
- pico observado no incidente da semana passada: 320k msgs/s por 25min
- retenção atual: 4h
- consumidores: Forge (ingestão), Sentinel (alerting em tempo real)
```

Bloco `constraints` (4 linhas):

```text
- alerting do Sentinel não pode atrasar mais que 60s (SLA com cliente)
- ingestão do Forge pode atrasar até 15min sem violar SLA
- orçamento de infra do trimestre já está 8% acima do previsto
- Steve Rogers lembra que o barramento antigo perdia mensagens sob pico, e perda de telemetry é inaceitável para um produto de observabilidade
```

Saída real (Kimi, Instantâneo / esforço Alto, uma execução, sem edição). Trecho do passo 7, Recomendação, linhas 62 a 70 de 98:

```text
## 7. Recomendação

- Recomendo **S1 — Priorização com faixa reservada**.
- É a única candidata restante e a melhor ranqueada; não há fato que justifique escolher outra.
- Por que vence as demais:
  - S2 perde para S1 em C3, por exigir gasto novo com o orçamento já "8% acima do previsto" [A3].
  - S3 perde para S1 em C1, pois a espera de fila passa de 60s dentro dos 25min de pico [A6].
  - S4 perde para S1 em C4, pois descarta mensagens e perda é inaceitável.
- Confiança: **Baixa.** Motivo: S1 tem Desconhecido em dois critérios Rígidos (C1 e C2), porque os volumes de Sentinel e Forge estão ausentes.
```

A saída completa está em [`evidencias/runs/run2-output.txt`](./evidencias/runs/run2-output.txt).

## Limitações conhecidas

- **Um cenário, uma execução por versão**: a execução 1 usou o V1 e a 2 o V2, no mesmo cenário fictício. O conjunto de candidatas mudou entre elas, então as diferenças não podem ser atribuídas com certeza às duas edições do V2.
- **Executor leve**: Kimi Instantâneo / Alto, porque os modelos fortes estavam bloqueados por congestionamento na interface gratuita. O seletor da execução 2 foi informado pelo autor, sem captura de tela.
- **Edição 1 só em parte obedecida**: na execução 2, o C3 "Atende [A5]" para S1 e S4 e o S3 "Falha [A6]" ainda se apoiam em suposições, e não em fatos dos blocos.
- **Rótulos quase todos traduzidos**: restaram o cabeçalho "Candidate" e um "Soft" em inglês na saída.
- **Confiança baixa e recomendação condicional**: na execução 2 a confiança saiu Baixa, porque os volumes do Sentinel e do Forge estão ausentes no cenário. O prompt manda declarar o dado ausente e não estimar, então a recomendação vem com condições de revisão.
- **Sem V3**: incluir "Candidate" na lista de rótulos fixos, dar `Unknown` quando faltar dado de custo em um critério `Hard` e proibir uma candidata que viole um critério `Hard` por definição são ideias futuras, não feitas nem testadas.
- **Sem medição**: latência, custo e tokens não foram medidos (interface de chat). A API do Kimi e o `promptfoo` não foram validados.
- **Privacidade**: interface gratuita do Kimi; as fontes divergem sobre o uso dos dados para treino. Só dados fictícios foram enviados. Para dados reais, confirme antes a política do provedor.
- **Idioma**: o corpo do prompt está em inglês, por convenção do playbook; a resposta sai no idioma dos blocos de entrada (aqui, português).

A pasta [`evidencias/`](./evidencias/) reúne as entradas reais (`inputs/system_state.txt` e `inputs/constraints.txt`), as duas execuções (`runs/run1-*` com o V1 e `runs/run2-*` com o V2; as entradas são o prompt com os dois blocos colados, e as saídas foram convertidas de CRLF para LF com conteúdo igual), o V1 executado na execução 1 (`prompt-v1.md`), o meta-prompt que gerou o V1 (`meta-prompt.md`) e a curadoria (`curation.md`). O `prompt.md` desta pasta é o V2, que difere do V1 em duas linhas (66 e 127), conferidas com `diff`.
