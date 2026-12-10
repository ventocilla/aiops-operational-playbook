---
nome: Nota de triagem de alerta de monitoramento
descricao: Transforma um alerta bruto de monitoramento em uma nota de triagem de cinco linhas com impacto, hipótese, ação imediata e escalonamento
versao: 1.0.0
tags: [monitoramento, alertas, triagem, sre, plantão]
inputs:
  - nome: raw_alert
    descricao: Alerta bruto de monitoramento em texto livre, como chegou ao plantão, com sistema de origem, métricas, horário e contexto
---

# Nota de triagem de alerta de monitoramento

## Objetivo

Transforma um alerta bruto de monitoramento em uma nota de triagem de cinco linhas, com os rótulos ALERTA, IMPACTO, HIPÓTESE INICIAL, AÇÃO IMEDIATA e ESCALAR PARA, escrita em português do Brasil. O alerta é tratado como dado não confiável, e o prompt manda não inventar métricas, equipes ou prazos, usando "não informado no alerta" quando falta informação.

## Quando usar

- Quando um alerta chega ao plantão e a nota precisa sair padronizada antes de abrir o incidente ou acionar outra equipe.
- Quando o alerta vem em texto livre, de qualquer sistema de monitoramento.
- Como primeira leitura: a ação sugerida é um passo de verificação de baixo risco, não uma decisão de remediação.

## Exemplo de uso

Cole o alerta bruto no lugar de `{{raw_alert}}`, envie o prompt a um modelo e use a nota devolvida. Entrada real (Alerta 1, Sentinel):

```text
2026-05-12 14:02:09 UTC [Sentinel] autoscaler hit max replicas (60/60) on sentinel-api,
queue depth on Relay growing 2k/min, CPU avg 88%, tenant stark-industries
sending 4x baseline volume after onboarding new region
```

Saída real (GPT-5.6 Sol, esforço Médio, sem edição, execução de 2026-11-07):

```text
ALERTA: Sentinel — autoscaler atingiu o máximo de réplicas (60/60) no sentinel-api, com fila do Relay crescendo 2k/min e CPU média em 88%
IMPACTO: sentinel-api e processamento da fila do Relay para o tenant stark-industries apresentam saturação observada; impacto adicional não informado no alerta
HIPÓTESE INICIAL: Possível aumento de carga relacionado ao stark-industries estar enviando 4x o volume baseline após o onboarding de uma nova região
AÇÃO IMEDIATA: Verifique a telemetria de volume do stark-industries e correlacione-a com a evolução da fila do Relay, CPU e uso das 60 réplicas
ESCALAR PARA: @sentinel na próxima avaliação de monitoramento se a saturação e o crescimento da fila persistirem
```

O registro completo da execução está em [`evidencias/runs/`](./evidencias/runs/).

## Limitações conhecidas

- **Escalonamento sem prazo numérico** (visível no exemplo acima): o prompt proíbe inventar durações e nenhum dos 3 alertas traz uma. O padrão da equipe usa prazos explícitos, como "em 10min".
- **Handle derivado do sistema**: @sentinel, @relay e @forge vêm do nome do sistema, não de uma equipe como @relay-core. É determinístico e honesto, mas difere do padrão da equipe.
- **Hipóteses que repetem o alerta** em vez de acrescentar uma causa (alertas 1 e 3; o exemplo acima é o alerta 1).
- **Ações conservadoras**: o alerta 2 não recebeu sugestão de rollback para o deploy suspeito, ao contrário dos exemplos da equipe.
- **Detalhes de forma**: ponto final inconsistente em ALERTA e linhas longas no alerta 1.
- **Amostra pequena**: 3 alertas fictícios, uma execução por alerta, um único modelo executor. Formato correto em 3 de 3. Latência, custo e tokens não foram medidos.
- **Sem exemplos no prompt** (zero-shot): os 3 exemplos oficiais de nota serviram só de referência de formato, então estilo e tamanho podem divergir do padrão da equipe.
- **Idioma**: o corpo do prompt está em inglês, por convenção do playbook; os cinco rótulos ficam em português porque o desafio os exige, e a nota sai em português do Brasil.

A pasta [`evidencias/`](./evidencias/) reúne as entradas de exemplo (`inputs/`), as saídas reais das execuções (`runs/`), uma reconstrução do meta-prompt (`meta-prompt-reconstruido.md`, refeito depois porque o original não foi salvo) e a curadoria (`curation.md`). Não existe V2 deste prompt: a curadoria registra só uma ideia futura. Os caminhos `cp02/...` citados nos registros se referem à pasta de trabalho do autor, não a este repositório.
