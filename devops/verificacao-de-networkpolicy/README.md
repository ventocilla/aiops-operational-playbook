---
nome: Verificação de NetworkPolicy
descricao: Audita uma NetworkPolicy contra as regras e o mapa de serviços com perguntas de verificação independentes e corrige apenas as falhas comprovadas
versao: 1.0.0
tags: [kubernetes, networkpolicy, verificacao, chain-of-verification, seguranca]
inputs:
  - nome: aegis_rules
    descricao: Regras de segurança da Aegis que definem os fluxos autorizados
  - nome: service_map
    descricao: Mapa de serviços com namespaces, labels de pod e portas permitidos
  - nome: policy_under_review
    descricao: NetworkPolicy a ser auditada, por exemplo a saída do prompt de geração
---

# Verificação de NetworkPolicy

## Objetivo
Audita uma NetworkPolicy contra as regras de segurança e o mapa de serviços por Chain of Verification: oito perguntas-base fixas (B1 a B8) mais pelo menos três perguntas extras sobre riscos da própria policy (E1 em diante), cada uma com veredito PASS, FAIL ou UNVERIFIABLE e a evidência citada da policy. Só as falhas comprovadas são corrigidas, e a correção é checada de novo. A saída tem duas seções, `=== VERIFICATION REPORT ===` e `=== REVISED POLICY ===`. Escrito por meta-prompting a partir de [meta-prompt.md](./evidencias/meta-prompt.md). O corpo do prompt está em inglês, como foi validado (ver o README da raiz).

É o par de [geracao-de-networkpolicy](../geracao-de-networkpolicy/), mas independente dele: serve para auditar qualquer NetworkPolicy colada em `{{policy_under_review}}`, inclusive a gerada por aquele prompt.

## Quando usar
- Antes de aplicar uma NetworkPolicy gerada por modelo ou escrita à mão, para confirmar o texto dela contra as regras da Aegis e o mapa de serviços.
- Em chat novo a cada rodada, para o verificador não herdar o contexto de quem gerou a policy. Repita com a policy revisada até uma rodada sem FAIL (regra do CP-06: parar sem FAIL ou no teto de 3 rodadas).
- Não substitui teste em cluster: o prompt avalia o texto da policy, não o comportamento dela.

## Exemplo de uso
Duas rodadas reais (EXECUTADO DE VERDADE) do CP-06, no ChatGPT, com GPT-6 nível "Alta" da UI, cada uma em um chat novo. Na rodada 1, a entrada foi a policy v1 do prompt de geração em `{{policy_under_review}}` ([p2-round1-input.txt](./evidencias/runs/p2-round1-input.txt), 223 linhas). A saída teve 12 vereditos (B1 a B8 e E1 a E4): 9 PASS, 1 FAIL e 2 UNVERIFIABLE. O FAIL foi a pergunta B2, linhas 8 a 11 de [p2-round1-output.clean.txt](./evidencias/runs/p2-round1-output.clean.txt):

```text
B2. Does every port explicitly declare its protocol, including both TCP and UDP for internal DNS where required?
VERDICT: FAIL
EVIDENCE: "      ports:", "        - port: 5432", "        - port: 9200", "        - port: 53". All three entries omit protocol, which defaults to TCP; DNS consequently lacks UDP.
FIX: Explicitly add TCP for Forge and Cerebro and both UDP and TCP for DNS port 53. Re-check: PASS; all entries now declare protocols, and DNS supports both required transports.
```

A correção da rodada 1 é a [policy-v2.yaml](./evidencias/runs/policy-v2.yaml) (85 linhas). Diferença entre a policy v1 (`run1-output.txt`, da pasta de geração) e a v2: só as portas mudam, com TCP explícito em 5432 e 9200 e UDP e TCP em 53:

```diff
58c58,59
<         - port: 5432
---
>         - protocol: TCP
>           port: 5432
69c70,71
<         - port: 9200
---
>         - protocol: TCP
>           port: 9200
80c82,85
<         - port: 53
---
>         - protocol: UDP
>           port: 53
>         - protocol: TCP
>           port: 53
```

Rodada 2: a policy v2 voltou como entrada ([p2-round2-input.txt](./evidencias/runs/p2-round2-input.txt), 228 linhas) e a saída teve 11 vereditos: B1 a B8 e E1 PASS, E2 e E3 UNVERIFIABLE, nenhum FAIL. Pela regra de parada não há v3. Os dois UNVERIFIABLE não se resolvem só com o texto da policy: E2 pergunta se os labels de namespace usados existem no cluster em execução, e E3 se as policies fornecidas são as únicas que dão acesso ao Sentinel no namespace.

Versões do prompt: a v1 ([evidencias/versoes/prompt-v1.md](./evidencias/versoes/prompt-v1.md)) nunca foi executada. Ao relê-la antes da primeira rodada, achei conflito entre as regras sobre inventar conteúdo e sobre tratar uma porta ausente do mapa de serviços (B5). Três edições nas linhas 75, 77 e 81 do corpo (89, 91 e 95 deste `prompt.md`, que tem 13 linhas de frontmatter e uma em branco antes do corpo) geraram a v2, que é o prompt desta pasta:

```diff
75c75
< - Does not invent namespaces, labels, services, ports or protocols.
---
> - Does not invent namespaces, labels, services or ports. Adds a protocol only when a baseline question requires it for a port the service map already provides.
77c77
< - Omits an affected allow rule if missing information prevents its safe implementation, recording the limitation with a GAP: comment.
---
> - Keeps a rule whose port is missing from the service map without a port restriction, recording the limitation with a GAP: comment (B5). Omits a rule only when its peer cannot be resolved from the service map, recording the limitation with a GAP: comment.
81c81
< Never omit a required port restriction in a way that implicitly authorizes all ports. Do not treat UNVERIFIABLE findings as authorization to expand access.
---
> A port left out only because the service map does not provide it is acceptable when flagged with a GAP: comment (B5). Do not treat UNVERIFIABLE findings as authorization to expand access.
```

## Limitações conhecidas
- O verificador avalia o texto da policy, não o cluster. Os dois UNVERIFIABLE da rodada 2 (E2 e E3) dependem de conferir no cluster `kubectl get ns --show-labels` e `kubectl get networkpolicy -n sentinel-prod` (PROPOSTO, não executado).
- n=1: cada rodada rodou uma vez, então a variabilidade das saídas é desconhecida. Latência, custo e tokens NÃO foram medidos (UI web do ChatGPT, sem dados de uso). O prompt entra na biblioteca como 1.0.0 com apenas essas duas rodadas reais como teste; essa decisão foi tomada no CP07.
- Qualidade da evidência: na rodada 1 a evidência de B7 resumiu as demais regras sem citá-las, e na rodada 2 a de B1 foi mais fraca. Anotado, não refeito.
- Capturas pela UI: na rodada 1 o input foi salvo como saída por engano ([p2-round1-WRONG-copied-input.txt](./evidencias/runs/p2-round1-WRONG-copied-input.txt), idêntico ao input por diff) e a rodada foi refeita. A cópia da saída da rodada 1 trouxe escapes de markdown; os `.clean.txt` são as cópias limpas e os brutos ficam intocados. Na rodada 2, a cópia da policy destruiu a estrutura do YAML ([p2-round2-policy-corrompida.txt](./evidencias/runs/p2-round2-policy-corrompida.txt), 73 linhas, renomeado no CP07 de `p2-round2-policy.yaml` por não ser YAML válido). A igualdade dela com a `policy-v2.yaml` só vale como texto normalizado, ignorando espaços.
- Quem escreveu o prompt (GPT-6.2) e quem o executou (GPT-6) são modelos diferentes do mesmo provedor (OpenAI). A policy nunca foi aplicada a um cluster.
- As entradas de exemplo e a curadoria completa, compartilhada com o prompt de geração, estão em [evidencias/inputs](../geracao-de-networkpolicy/evidencias/inputs/) e [curation.md](../geracao-de-networkpolicy/evidencias/curation.md).
