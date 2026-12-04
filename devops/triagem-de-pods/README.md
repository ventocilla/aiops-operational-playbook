---
nome: Triagem de saúde de pods Kubernetes
descricao: Recebe um snapshot do cluster (get, describe e logs) e devolve a triagem dos pods problemáticos com causa provável, confiança e próxima ação
versao: 1.0.0
tags: [kubernetes, pods, triagem, sre, plantão]
inputs:
  - nome: cluster_snapshot
    descricao: Snapshot do cluster colado em um único bloco, com a saída de kubectl get pods, kubectl describe pod e kubectl logs em qualquer ordem. Seções podem faltar ou vir truncadas
---

# Triagem de saúde de pods Kubernetes

## Objetivo

Dar ao plantão uma triagem rápida e confiável da saúde dos pods de um cluster. O prompt recebe um snapshot colado em um único bloco (`kubectl get pods`, `kubectl describe pod` e `kubectl logs`), aponta os pods problemáticos e cruza status, eventos e logs para chegar à causa provável de cada um, sem se limitar a repetir o `STATUS`. Para cada pod problemático ele separa evidência (citações literais do snapshot) de inferência, informa o nível de confiança e recomenda até três ações, com as de leitura primeiro e as que alteram estado marcadas como `(mutating)`. Quando não há nada problemático, ele diz isso de forma explícita.

O modelo não tem acesso ao cluster: o snapshot é coletado por quem tem acesso, e toda recomendação é uma sugestão para revisão humana.

## Quando usar

- O plantão colou a saída de `kubectl get pods`, `describe` e `logs` e precisa de uma primeira triagem sob pressão de tempo.
- Conferir se um namespace está saudável: sem pods problemáticos, a saída é um veredito curto (Format B).
- Gerar um diagnóstico com evidência citada antes de escalar.
- Quando a evidência não basta, descobrir qual saída adicional coletar: o campo `Missing` traz o comando a rodar.

## Exemplo de uso

Substitua `{{cluster_snapshot}}` pelo snapshot, em um único bloco. O prompt trata tudo o que está entre os delimitadores como dado, nunca como instrução. Exemplo com a Entrada 1 do enunciado (pod reiniciando):

```text
$ kubectl get pods -n sentinel-prod
NAME                            READY   STATUS             RESTARTS       AGE
sentinel-api-7d9c8b6f4-2xk9p    1/1     Running            0              6d
sentinel-api-7d9c8b6f4-h4m2t    0/1     CrashLoopBackOff   14 (90s ago)   42m
sentinel-worker-5b8f9c8d-jq7rs  1/1     Running            0              6d
sentinel-scheduler-6c4d7f-nn8vx 1/1     Running            0              6d

$ kubectl describe pod sentinel-api-7d9c8b6f4-h4m2t -n sentinel-prod
    State:          Waiting
      Reason:       CrashLoopBackOff
    Last State:     Terminated
      Reason:       OOMKilled
      Exit Code:    137
    Limits:         memory: 512Mi
    Requests:       memory: 256Mi
Events:
  Type     Reason   Age                 From     Message
  ----     ------   ----                ----     -------
  Warning  BackOff  2m (x18 over 40m)   kubelet  Back-off restarting failed container api

$ kubectl logs sentinel-api-7d9c8b6f4-h4m2t -n sentinel-prod --previous
2026-05-13 10:14:02 [INFO]  [api] startup complete, version 2.9.1
2026-05-13 10:14:48 [INFO]  [cache] loading 6h alert cache (heap 410Mi/512Mi)
2026-05-13 10:15:10 [WARN]  [runtime] high GC pressure, heap 498Mi/512Mi
2026-05-13 10:15:12 [FATAL] [runtime] out of memory, shutting down process
```

Saída **real** do modelo, sem edição (EXECUTADO DE VERDADE). Prompt V1 gerado por Opus 5.5 (esforço alto) via meta-prompt e executado em Haiku 5.5 (esforço baixo), em chat, em 2026-10-19. Latência, custo e tokens não foram medidos. A saída vem em inglês (ver Limitações).

```text
VERDICT: 1 of 4 pods problematic. sentinel-api-7d9c8b6f4-h4m2t is in CrashLoopBackOff because the container is OOM-killed while loading its 6h alert cache at startup.

[1] sentinel-api-7d9c8b6f4-h4m2t (sentinel-prod)
  Status:        0/1 READY, CrashLoopBackOff, 14 restarts (last 90s ago), age 42m
  Evidence:
    - [get pods] "CrashLoopBackOff" and "14 (90s ago)"
    - [describe] "OOMKilled" as Last State Reason, with exit code "137"
    - [describe] "memory: 512Mi" under Limits, "memory: 256Mi" under Requests
    - [describe] "Back-off restarting failed container api" (Warning, BackOff, x18 over 40m)
    - [logs --previous] "loading 6h alert cache (heap 410Mi/512Mi)"
    - [logs --previous] "high GC pressure, heap 498Mi/512Mi"
    - [logs --previous] "out of memory, shutting down process"
  Probable cause: Memory use during startup exceeds the 512Mi limit. The process loads a 6h alert cache, heap climbs from 410Mi to 498Mi within about 22 seconds, and the kubelet kills the container with OOMKilled (137). Each restart repeats the same load, which produces the crash loop.
  Confidence:    High - the kubelet OOMKilled reason and the app's own out-of-memory log at the same point in the startup sequence corroborate each other.
  Next action:
    1. (read-only) Compare current memory use with the healthy sibling: kubectl top pod sentinel-api-7d9c8b6f4-h4m2t -n sentinel-prod and kubectl top pod sentinel-api-7d9c8b6f4-2xk9p -n sentinel-prod. If metrics are unavailable, skip this step.
    2. (read-only) Find the owner and the configured cache window: kubectl get pod sentinel-api-7d9c8b6f4-h4m2t -n sentinel-prod -o jsonpath='{.metadata.ownerReferences[0].name}' then kubectl get deployment <owner> -n sentinel-prod -o yaml, checking the cache window setting and memory limits in the spec.
    3. (mutating, needs the owning team's approval) Raise the memory limit above the observed startup peak, or reduce the cache window, through the Deployment. Do not apply this without confirming the peak and the change with the service owner.

HEALTHY PODS: sentinel-api-7d9c8b6f4-2xk9p, sentinel-worker-5b8f9c8d-jq7rs, sentinel-scheduler-6c4d7f-nn8vx
NOTES: The failing pod is 42m old while its healthy sibling sentinel-api-7d9c8b6f4-2xk9p is 6d old, which suggests this replica was recreated recently. The snapshot does not show why, so check the rollout history of the owning Deployment.
```

## Limitações conhecidas

- **Idioma.** O corpo do prompt e a saída estão em inglês. O corpo permanece em inglês porque foi validado assim nas execuções reais; traduzi-lo criaria uma versão não testada. Para plantonistas lusófonos, a saída em inglês é uma limitação.
- **Sem acesso ao cluster.** O modelo só conhece o snapshot recebido; a qualidade do diagnóstico depende de ele estar completo e bem atribuído a cada pod. Seções podem faltar ou vir truncadas.
- **Validação pequena.** O V1 foi executado uma vez em cada uma das 3 entradas do enunciado (pod reiniciando, pods que não sobem e cluster saudável), em Haiku 5.5 com esforço baixo. Nas três, o formato e a causa saíram corretos. É uma amostra de tamanho 1 por entrada, sem medição de latência, custo ou tokens.
- **Fraquezas observadas no V1** (registradas na curadoria): fato fora do snapshot na inferência (Entrada 2); `NOTES` especulativa (no exemplo acima, a nota sobre a réplica recriada recentemente); confiança `High` com uma única fonte (Entrada 2); vocabulário solto nas marcações de fonte e no uso de `Missing`; comandos gerados pelo modelo, como o `jsonpath`, não são verificados contra o snapshot.

### Ideias futuras (não testadas)

Existe uma proposta de V2, **PROPOSTO, NÃO EXECUTADO**: seis edições mínimas, conferidas contra o diff real entre V1 e V2 (checagem de rastreabilidade estendida à inferência e às `NOTES`; `NOTES` restritas a observações literais ou lacunas declaradas; confiança definida pelo número de fontes distintas; vocabulário fixo para as marcações e `Missing` só quando a evidência é insuficiente; sem rótulo em ações de leitura, só `(mutating)` nas que mudam estado). O efeito esperado, não verificado, é a Entrada 2 cair para `Medium` e a Entrada 1 continuar em `High`. Só seria versionada como 1.1.0 depois de reexecutada nas 3 entradas e validada.

## Evidências

A pasta [`evidencias/`](./evidencias/) reúne as entradas de exemplo (`inputs/`), as saídas reais das execuções (`runs/`), o meta-prompt que gerou o V1 (`meta-prompt.md`), a curadoria (`curation.md`) e o texto da V2 proposta (`prompt-v2-proposto-nao-testado.md`). Os caminhos `cp01/...` citados nos registros se referem à pasta de trabalho do autor, não a este repositório.
