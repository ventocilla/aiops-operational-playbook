---
nome: Análise de causa-raiz de degradação de serviço
descricao: Analisa um pacote de artefatos com configuração, métricas e logs e propõe a causa-raiz mais defensável, com linha do tempo, hipóteses concorrentes e ações proporcionais
versao: 1.0.0
tags: [causa-raiz, rca, incidentes, observabilidade, sre]
inputs:
  - nome: artifact_package
    descricao: Pacote de artefatos do incidente em um único bloco, com as seções CONFIG (configuração declarada), METRICS (séries temporais observadas) e LOG (eventos do período), cada uma com seu cabeçalho exato
---

# Análise de causa-raiz de degradação de serviço

## Objetivo

Recebe um pacote de artefatos de um incidente (configuração declarada, métricas e logs) e propõe a causa-raiz mais defensável, em português. O relatório separa gatilho, mecanismo, amplificador e sintoma, compara hipóteses concorrentes, declara o que não pode ser concluído e termina com ações recomendadas. O pacote é a única fonte de verdade do incidente, e o prompt não assume arquitetura nem tecnologia.

## Quando usar

- Quando uma degradação já aconteceu e você tem os três artefatos (configuração, métricas e logs) para colar num único bloco, com os cabeçalhos exatos `=== CONFIG ===`, `=== METRICS ===` e `=== LOG ===`.
- Quando a pergunta é por que aconteceu, e não só o que aconteceu: o prompt pede a causa subjacente, não a repetição dos sintomas.
- Para reaproveitar em outro incidente, troque só o pacote.
- Antes de enviar a um provedor externo, sanitize os nomes reais (ver Limitações conhecidas).

## Exemplo de uso

Monte o pacote com as três seções e cole no lugar de `{{artifact_package}}`. Entrada real (pacote sanitizado, 43 linhas):

```text
=== CONFIG ===
# SERVICE_X.yaml — configuração do cluster Elasticsearch (repositório de infra)
SERVICE_X:
  shards: 12
  replicas_per_shard: 1
  jvm_heap: 8g
  refresh_interval: 1s
  reindex_job:
    schedule: "0 2 * * *"     # roda todo dia às 02:00
    avg_duration_min: 90      # normalmente termina ~03:30
  query_cache:
    enabled: true
    size_mb: 512

=== METRICS ===
timestamp              search_p99_ms   indexed_docs_per_s   heap_used_pct   cache_hit_pct
2026-05-13 08:00 UTC   850             4200                 61              74
2026-05-13 08:30 UTC   1100            4100                 68              71
2026-05-13 09:00 UTC   2300            9800                 79              58
2026-05-13 09:30 UTC   4100            11200                88              41
2026-05-13 10:00 UTC   6700            12400                94              29

=== LOG ===
[2026-05-13T08:02:11,540][INFO ][o.e.t.LoggingTaskListener              ][NODE_A] reindex task [88123] (scheduled 02:00) progress, created [3.8M]/[10M] docs (38%)
[2026-05-13T08:14:33,019][WARN ][o.e.m.j.JvmGcMonitorService            ][NODE_A] [gc][young] duration [620ms], collections [1] in [10s], heap [4.9gb]->[3.1gb]/[8gb]
[2026-05-13T08:41:07,222][INFO ][o.e.i.IndexingMemoryController         ][NODE_A] now throttling indexing for shard [INDEX_A][7]: segment writing can't keep up
[2026-05-13T09:03:55,810][WARN ][o.e.t.ThreadPool                       ][NODE_A] write thread pool queue at [150/200]
[2026-05-13T09:12:48,402][WARN ][o.e.m.j.JvmGcMonitorService            ][NODE_A] [gc][old] duration [1.1s], collections [2] in [60s], heap [6.3gb]->[5.9gb]/[8gb]
[2026-05-13T09:20:02,118][INFO ][o.e.t.LoggingTaskListener              ][NODE_A] reindex task [88123] (scheduled 02:00) progress, created [4.0M]/[10M] docs (40%)
[2026-05-13T09:31:17,653][WARN ][o.e.i.b.HierarchyCircuitBreakerService ][NODE_A] [parent] usage [6.9gb/8gb] (86%), approaching limit
[2026-05-13T09:44:29,901][WARN ][o.e.s.SearchService                    ][NODE_A] slow query on shard [INDEX_A][7] took [2380ms]
[2026-05-13T09:51:08,377][WARN ][o.e.t.ThreadPool                       ][NODE_A] write thread pool queue at [188/200]
[2026-05-13T09:58:41,102][WARN ][o.e.t.ThreadPool                       ][NODE_A] write thread pool queue full [200/200], rejecting bulk — EsRejectedExecutionException
[2026-05-13T09:58:43,210][WARN ][o.e.m.j.JvmGcMonitorService            ][NODE_A] [gc][old] duration [1.8s], collections [4] in [60s], heap [7.6gb]->[7.4gb]/[8gb]
[2026-05-13T09:58:44,005][INFO ][o.e.t.LoggingTaskListener              ][NODE_A] reindex task [88123] (scheduled 02:00) still running, created [4.1M]/[10M] docs (41%), ETA unknown
[2026-05-13T09:58:45,889][WARN ][o.e.i.IndexingMemoryController         ][NODE_A] indexing buffer above limit, throttling shard [INDEX_A][7]
[2026-05-13T09:58:46,330][DEBUG][o.e.s.query.QueryPhase                 ][NODE_A] shard [INDEX_A][7] search took [5031ms] (timeout [5000ms])
[2026-05-13T09:58:46,512][ERROR][o.e.s.SearchService                    ][NODE_A] search returned partial results: 11/12 shards succeeded
[2026-05-13T09:58:46,701][WARN ][o.e.i.b.HierarchyCircuitBreakerService ][NODE_A] [parent] circuit breaker tripped, usage [7.7gb/8gb] (96%) over limit
[2026-05-13T09:58:47,001][WARN ][o.e.i.cache.query.IndicesQueryCache    ][NODE_A] query cache eviction rate spiking, hit_ratio dropped to 0.29
[2026-05-13T10:01:12,778][ERROR][o.e.s.SearchService                    ][NODE_A] CircuitBreakingException: [parent] Data too large, would be [7.9gb/8gb]
[2026-05-13T10:03:39,255][WARN ][o.e.t.ThreadPool                       ][NODE_A] write thread pool rejected [1284] bulk requests in last 5min
[2026-05-13T10:05:50,640][ERROR][o.e.s.SearchService                    ][NODE_A] all shards failed for index [INDEX_A] on 3 of last 20 queries
```

Saída real (app web do Gemini em modo Auto, modelo exato não identificado, uma execução, sem edição). Trecho do Resumo, linhas 1 e 2 de 190:

```text
Resumo
A degradação observada em NODE_A e no índice INDEX_A está associada à execução prolongada de reindex task [88123] além da janela prevista (02:00 com avg_duration_min: 90), combinada ao aumento de indexed_docs_per_s (4200 às 08:00 UTC para 12400 às 10:00 UTC), elevando heap_used_pct até 94% e culminando em saturação de fila de escrita, contenção de memória/circuit breaker e falhas/timeouts de busca, com confiança Medium. A causa subjacente exata que prolongou a tarefa e elevou a taxa de indexação não é diretamente comprovada apenas pelo pacote fornecido, restando incertezas sobre fatores externos ou de carga não observados.
```

Trecho da seção Causa-raiz, linhas 56 a 62:

```text
Causa-raiz
Causa subjacente (parcialmente inferida / não totalmente isolada no pacote): Execução anômala e prolongada de reindex task [88123] além do tempo médio esperado (avg_duration_min: 90 a partir de 02:00), acompanhada de elevação de indexed_docs_per_s (de 4200 para até 12400) -> Mecanismo: Pressão contínua de escrita e indexação sobre NODE_A e shard [INDEX_A][7] (com indexing buffer acima do limite, segment writing can't keep up e saturação da fila de write thread pool até [200/200]), elevando a ocupação de heap (jvm_heap: 8g, chegando a 94% / 7.7gb–7.9gb), intensificando [gc][old] com recuperação reduzida e pressionando a memória gerenciada ([parent] circuit breaker e evicção do query cache) -> Efeitos observados: Rejeições de bulk (EsRejectedExecutionException, 1284 em 5min), estrangulamento de escrita no shard [INDEX_A][7], aumento de search_p99_ms (850 para 6700), queda de cache_hit_pct (74% para 29%), consultas lentas/com timeout (2380ms, 5031ms vs 5000ms), resultados parciais (11/12 shards succeeded), CircuitBreakingException e falha total de shards para INDEX_A em 3 de 20 consultas.

Falha próxima (proximate failure): Exaustão da capacidade de processamento e memória no NODE_A — manifestada pela saturação da fila do write thread pool ([200/200]), elevação do heap (94%), disparo do [parent] circuit breaker (96% / 7.9gb/8gb) e estouro de timeout [5000ms] na busca do shard [INDEX_A][7].

Por que esta explicação é mais bem sustentada: Ela conecta o primeiro desvio claro em relação a CONFIG (reindex task [88123] ativa às 08:02:11,540, muito após ~03:30 previsto por schedule: "0 2 * * *" e avg_duration_min: 90), a subida de indexed_docs_per_s para 9800–12400 e os primeiros avisos de contenção de escrita (08:41:07,222 e 09:03:55,810) antes do pico de latência de busca, rejeições massivas e CircuitBreakingException. Ainda assim, os dados não demonstram por que a tarefa de reindexação ultrapassou 90 minutos nem o que elevou indexed_docs_per_s após 08:30 UTC.

```

A saída completa está em [`evidencias/runs/run1-output.txt`](./evidencias/runs/run1-output.txt).

## Limitações conhecidas

- **Execução única, modelo não identificado**: o app web do Gemini em modo Auto não mostrou o modelo usado. A tentativa pela API (gemini-3.8-flash, plano gratuito) falhou com HTTP 503 e não gerou nada; não há registro versionado desse erro.
- **Amostra pequena**: um pacote sanitizado, uma execução. Latência, custo e tokens não foram medidos.
- **Ações recomendadas genéricas**: a saída dá objetivo e risco, mas quase nenhuma operação concreta (o que pausar ou limitar, como checar o status da tarefa).
- **Ressalvas em excesso e rótulos em inglês**: "Medium", "favored" e "unresolved" aparecem dentro de uma saída em português, e o Resumo é uma frase longa.
- **Títulos sem `##` no arquivo salvo**: aparecem como texto simples. Pode ter sido o modelo ou a cópia da UI; sem a resposta bruta, não dá para saber.
- **Sanitização por conta de quem usa**: o prompt não sanitiza nada. Antes de enviar a um provedor externo, troque hostnames, índices e nomes de serviço, mantendo timestamps, números, nomes de classes e de métricas, porque o raciocínio depende deles. O plano gratuito do Gemini pode usar os dados enviados.
- **Sem V2**: menos ressalvas, ações concretas e rótulos em português são possibilidades futuras, não feitas.
- **Idioma**: o corpo do prompt está em inglês, por convenção do playbook; o relatório sai em português do Brasil, com termos técnicos, nomes de métricas e trechos de log no idioma original.

A pasta [`evidencias/`](./evidencias/) reúne o pacote sanitizado (`inputs/package.txt`), o que foi enviado ao modelo (`runs/run1-input.txt`, o prompt com o pacote no lugar do placeholder), a saída real (`runs/run1-output.txt`, convertida de CRLF para LF com conteúdo igual), o meta-prompt que gerou o V1 (`meta-prompt.md`) e a curadoria (`curation.md`). O pacote cru, com os nomes reais, nunca foi versionado, e o registro do erro 503 não está aqui. Os caminhos `cp03/...` citados nos registros se referem à pasta de trabalho do autor, não a este repositório.
