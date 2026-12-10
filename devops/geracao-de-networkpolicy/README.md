---
nome: Geração de NetworkPolicy restritiva
descricao: Transforma um manifesto NetworkPolicy permissivo em objetos restritivos que aplicam as regras de segurança e o mapa de serviços
versao: 1.0.0
tags: [kubernetes, networkpolicy, seguranca, least-privilege]
inputs:
  - nome: permissive_manifest
    descricao: Manifesto NetworkPolicy permissivo a ser corrigido
  - nome: aegis_rules
    descricao: Regras de segurança da Aegis que a policy deve aplicar
  - nome: service_map
    descricao: Mapa de serviços com namespaces, labels de pod e portas permitidos
---

# Geração de NetworkPolicy restritiva

## Objetivo
Recebe um manifesto NetworkPolicy permissivo, as regras de segurança da Aegis e o mapa de serviços, e devolve somente YAML: objetos NetworkPolicy restritivos, com o default-deny em um objeto separado e um comentário acima de cada regra. Técnica R-I-S-E (Role, Input, Steps, Expectation) em zero-shot, escrita por meta-prompting a partir de [meta-prompt.md](./evidencias/meta-prompt.md) e parametrizada com {{placeholders}}. O corpo do prompt está em inglês, como foi validado (ver o README da raiz).

O resultado pode ser auditado com [verificacao-de-networkpolicy](../verificacao-de-networkpolicy/), que recebe a policy gerada em `{{policy_under_review}}`.

## Quando usar
- Um manifesto NetworkPolicy foi barrado pela revisão de segurança por ser permissivo (regras vazias que liberam qualquer origem ou destino) e precisa ser reescrito com privilégio mínimo.
- Você tem as regras de segurança em texto e um mapa de serviços com namespace, labels de pod e portas.
- Aplique a policy gerada só depois de verificá-la. O prompt não inventa identificadores: o que falta no mapa vira comentário `GAP:` e o label de namespace não confirmado vira `ASSUMPTION:`.

## Exemplo de uso
Execução real (EXECUTADO DE VERDADE) do CP-06 no ChatGPT, com GPT-5.6 Sol, nível "Média" da UI. As entradas completas estão em [evidencias/inputs](./evidencias/inputs/) e o prompt já preenchido em [run1-input.txt](./evidencias/runs/run1-input.txt).

Placeholder `{{aegis_rules}}`:

```text
NetworkPolicy para o namespace "sentinel-prod":
- pods do Sentinel só aceitam tráfego de entrada do Relay (consumo de
  eventos) e do gateway de API da plataforma
- pods do Sentinel só fazem saída para: Forge (warehouse, porta 5432),
  Cerebro (busca, porta 9200) e DNS interno
- nada de "allow all" em ingress ou egress
- política default-deny explícita no namespace
- toda regra precisa de comentário dizendo qual fluxo legítimo ela libera
```

Placeholder `{{service_map}}`:

```text
Sentinel     → namespace sentinel-prod, pods com label app=sentinel
Relay        → namespace relay-prod,    pods com label app=relay
API gateway  → namespace edge,          pods com label app=api-gateway
Forge        → namespace forge-prod,    pods com label app=forge,   porta 5432 (Postgres do warehouse)
Cerebro      → namespace cerebro-prod,  pods com label app=cerebro, porta 9200 (Elasticsearch)
DNS interno  → namespace kube-system,   pods com label k8s-app=kube-dns, porta 53
```

Placeholder `{{permissive_manifest}}` (as linhas 13 e 15 são o defeito a corrigir):

```yaml
# manifesto barrado pela revisão de segurança — permissivo demais
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: sentinel-allow
  namespace: sentinel-prod
spec:
  podSelector: {}          # aplica a todos os pods do namespace
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - {}                   # libera QUALQUER origem
  egress:
    - {}                   # libera QUALQUER destino
```

Saída obtida (policy v1), trecho do default-deny, linhas 1 a 14 de [run1-output.txt](./evidencias/runs/run1-output.txt):

```yaml
# Explicit namespace-wide default-deny for all ingress and egress traffic in sentinel-prod.
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: sentinel-default-deny
  namespace: sentinel-prod
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
  ingress: []
  egress: []
---
```

Trecho da regra de ingress do Relay (linhas 28 a 37 do mesmo arquivo). A porta de entrada não consta no mapa de serviços, então a regra fica sem restrição de porta e leva `GAP:`, e o label do namespace leva `ASSUMPTION:`:

```yaml
  ingress:
    # Allow Relay pods in relay-prod to send events to Sentinel. GAP: Relay ingress port was not provided and should be restricted when confirmed.
    - from:
        - # ASSUMPTION: kubernetes.io/metadata.name=relay-prod must be confirmed in the cluster.
          namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: relay-prod
          podSelector:
            matchLabels:
              app: relay
```

Resultado completo da execução: 2 objetos (`sentinel-default-deny` e `sentinel-allowed-flows`), 80 linhas, YAML válido no parse (PyYAML). As saídas para Forge (5432), Cerebro (9200) e DNS (53) estão nas linhas 47 a 80. O literal proibido (traço, espaço e chaves vazias) aparece só nas entradas, nas linhas 13 e 15 do manifesto; a saída tem 0 ocorrências (`grep -cF`, EXECUTADO DE VERDADE).

## Limitações conhecidas
- A policy v1 desta execução tem um defeito: as portas saíram sem protocolo (linhas 58, 69 e 80 de `run1-output.txt`), o que o Kubernetes interpreta como TCP, e o DNS na porta 53 ficou só com TCP. A verificação reprovou B2 e gerou a `policy-v2.yaml` (ver [verificacao-de-networkpolicy](../verificacao-de-networkpolicy/)); este prompt não foi alterado.
- n=1: uma execução, sem repetições, então a variabilidade das saídas é desconhecida. Latência, custo e tokens NÃO foram medidos (UI web do ChatGPT, sem dados de uso); os asserts do CP08 sobre 5 s e US$ 0,01 ficam sem teste.
- A policy nunca foi aplicada a um cluster. Os labels `kubernetes.io/metadata.name` e a existência de outras NetworkPolicies em `sentinel-prod` não foram confirmados (PROPOSTO, não executado: `kubectl get ns --show-labels` e `kubectl get networkpolicy -n sentinel-prod`).
- Gerador (GPT-6.2) e executor (GPT-5.6 Sol) são modelos diferentes, mas do mesmo provedor. O seletor mostrava o executor como programado para descontinuação em 23 de dezembro.
- Copiar YAML sem cerca de código da UI do ChatGPT é pouco confiável: a primeira captura desta saída perdeu indentação e foi refeita com o botão Copiar. No CP08, capturar pela API.
- Técnicas, decisões, desvios e pendências completos em [curation.md](./evidencias/curation.md), compartilhada com o prompt de verificação.
