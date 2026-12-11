# Curadoria do CP-06: endurecimento da NetworkPolicy do Sentinel

> **Nota do CP07:** esta curadoria foi escrita em inglês durante o CP-06 e traduzida para pt-BR na migração. O conteúdo não foi alterado; os nomes de arquivo foram mantidos como no CP-06 e correspondem ao repositório assim:
>
> - `prompt-v1.md` é o `prompt.md` desta pasta (prompt 1, geração).
> - `prompt-p2-v2.md` é o `prompt.md` de `../../verificacao-de-networkpolicy/`; `prompt-p2-v1.md` é o `evidencias/versoes/prompt-v1.md` dessa pasta.
> - `meta-prompt-p2.md` é o `evidencias/meta-prompt.md` da pasta de verificação.
> - Os arquivos `runs/p2-*` e `runs/policy-v2.yaml` ficam em `evidencias/runs/` da pasta de verificação; os `runs/run1-*` ficam nesta pasta.
> - `p2-round2-policy.yaml` foi renomeado para `p2-round2-policy-corrompida.txt`: a cópia da UI destruiu a estrutura e o arquivo não é YAML válido.

## 1. Escopo e entregáveis
O CP-06 pede um prompt parametrizável que receba um manifesto NetworkPolicy permissivo, as regras da Aegis e o mapa de serviços e devolva uma NetworkPolicy endurecida, mais um processo de verificação e refino cujas iterações fazem parte da entrega.

Entregáveis produzidos:
- prompt-v1.md: prompt 1 (geração), placeholders {{permissive_manifest}}, {{aegis_rules}}, {{service_map}}.
- prompt-p2-v2.md: prompt 2 (verificação), placeholders {{aegis_rules}}, {{service_map}}, {{policy_under_review}}.
- runs/policy-v2.yaml: policy final (2 objetos, YAML válido no parse).
- runs/: entradas, saídas brutas e saídas limpas da execução de geração e das rodadas 1 e 2 de verificação.

## 2. Técnicas escolhidas e por quê
- Prompt 1 (geração): R-I-S-E zero-shot (Role, Input, Steps, Expectation). A tarefa fica totalmente especificada pelo manifesto, pelas regras da Aegis e pelo mapa de serviços, então não foram incluídos exemplos. Contrato de saída: apenas YAML puro, dois objetos separados por "---", um comentário acima de cada regra.
- Prompt 2 (verificação): Chain of Verification. Perguntas-base B1 a B8 mais perguntas extras E, cada uma respondida com veredito (PASS, FAIL ou UNVERIFIABLE) e evidência citada. Só as falhas são corrigidas, seguidas de uma nova checagem.
- Dois prompts em vez de um: geração e verificação são separadas, e cada rodada de verificação rodou em um chat novo, então o verificador não herdou o contexto do gerador.
- Meta-prompting: os dois prompts foram escritos por um modelo gerador a partir de um meta-prompt (meta-prompt.md, meta-prompt-p2.md) e são parametrizados com {{placeholders}}. Sem agentes, ferramentas ou MCP.
- Regra de parada da verificação: parar quando uma rodada não retornar FAIL, com teto de 3 rodadas.

## 3. Decisões de projeto
- Parâmetros: o prompt 1 recebe três ({{permissive_manifest}}, {{aegis_rules}}, {{service_map}}). O prompt 2 recebe {{aegis_rules}}, {{service_map}}, {{policy_under_review}}; o gerador removeu {{permissive_manifest}} do prompt 2 e isso foi aceito.
- Saída do prompt 1: apenas YAML puro, dois objetos NetworkPolicy (um default-deny e um de permissão) separados por "---", com um comentário acima de cada regra.
- O literal traço seguido de chaves vazias (peer allow-all) nunca deve aparecer nas saídas, nem em comentários; quando necessário, é descrito em palavras (assert do CP08).
- Peers de namespace: o namespaceSelector usa o label automático kubernetes.io/metadata.name, sinalizado com um comentário ASSUMPTION: porque o label não foi confirmado no cluster.
- Portas ausentes: uma regra cuja porta não consta no mapa de serviços fica sem restrição de porta e leva um comentário GAP:. As regras de ingress mantêm isso por design.
- Conflitos entre regras e mapa de serviços são registrados com comentários NOTE: em vez de resolvidos em silêncio.

## 4. Modelos usados
Todas as execuções foram feitas na interface web do ChatGPT (sem API), com os nomes exatos exibidos no seletor de modelos:
- GPT-6.2 (nível "Alta" na UI): gerador do prompt 1 e do prompt 2, a partir dos meta-prompts.
- GPT-5.6 Sol (nível "Média" na UI): executor do prompt 1. O seletor o mostrava como programado para descontinuação em 23 de dezembro.
- GPT-6 (nível "Alta" na UI): executor do prompt 2 (verificação) nas rodadas 1 e 2, cada uma em um chat novo.

Gerador e executor são modelos diferentes. O nível de capacidade (forte ou médio) desses modelos não é conhecido; as escolhas foram feitas por independência entre gerador e executor, não por presumida força.

## 5. Iterações: v1, verificação, v2, rodada 2
- Execução de geração (prompt-v1.md, GPT-5.6 Sol): entrada runs/run1-input.txt (91 linhas), saída runs/run1-output.txt (80 linhas). Resultado: policy v1 com 2 objetos (sentinel-default-deny e sentinel-allowed-flows), YAML válido no parse. Defeito: portas declaradas sem protocolo, DNS na porta 53 só com TCP.
- Revisão do prompt 2 antes da execução: o prompt-p2-v1.md nunca foi executado. A leitura achou conflitos entre suas regras sobre inventar conteúdo e sobre tratar uma porta ausente do mapa de serviços. Três edições de linha (linhas 75, 77 e 81) produziram o prompt-p2-v2.md (132 linhas).
- Rodada 1 (prompt-p2-v2.md, GPT-6, chat novo, entrada runs/p2-round1-input.txt, 223 linhas): 12 vereditos, um FAIL (B2, protocolo e DNS). A policy corrigida é runs/policy-v2.yaml (85 linhas, 2 objetos, YAML válido no parse). Difere da v1 apenas nas portas: TCP explícito em 5432 e 9200, UDP e TCP em 53.
- Rodada 2 (policy v2 como entrada, GPT-6, chat novo, entrada runs/p2-round2-input.txt, 228 linhas): 11 vereditos. B1 a B8 e E1 PASS, E2 e E3 UNVERIFIABLE, nenhum FAIL; pela regra de parada não há v3. A seção de policy dessa captura foi corrompida pela cópia da UI (73 linhas, YAML inválido). Comparada como texto normalizado, ignorando espaços e marcas markdown, é igual à policy-v2.yaml, exceto por um token de chaves vazias perdido na captura.
- Policy final: runs/policy-v2.yaml, após 2 das 3 rodadas máximas de verificação.

## 6. Desvios e lições
- Primeira captura com perdas da saída de geração: o texto colado perdeu a indentação, as linhas de comentário "#" viraram títulos e o "---" se perdeu. Ela não foi validada nem reconstruída; a saída foi copiada de novo com o botão Copiar e a segunda captura foi fiel.
- Arquivo errado na rodada 1: o input preenchido foi salvo como saída por engano (223 linhas, idêntico ao input por diff). Ele é mantido como runs/p2-round1-WRONG-copied-input.txt e a rodada foi refeita em um chat novo.
- Dois tipos de corrupção na cópia da UI de saída sem cerca de código: a rodada 1 acrescentou escapes de markdown (reversível; as cópias limpas são os arquivos .clean.txt, com os brutos intocados), a rodada 2 destruiu a estrutura do YAML (não reconstruída). Lição: copiar YAML sem cerca de código da UI do ChatGPT não é confiável; no CP08, capturar as saídas pela API ou pelo promptfoo.
- A V1 do prompt 1 foi aceita sem edição, incluindo um passo que o gerador acrescentou por conta própria: combinar namespaceSelector e podSelector no mesmo peer (semântica AND).
- Qualidade da evidência na verificação: na rodada 1 a evidência de B7 resumiu as demais regras sem citá-las, e na rodada 2 a evidência de B1 foi mais fraca. Anotado, não refeito.
- Ambiente: o Python do sistema não tem PyYAML; o YAML foi validado com uv run --no-project --with pyyaml python.

## 7. Limitações (não medidas)
- No CP06, latência, custo e uso de tokens NÃO foram medidos: as execuções foram feitas na UI web do ChatGPT, que não fornece dados de uso. O único tempo observado foi uma nota informal da UI de cerca de 1m 16s de "thinking" em uma execução, que não é uma medição. Foram medidos no CP08 (ver a seção CP08 no fim deste arquivo).
- n=1: cada etapa rodou uma vez, sem repetições, então a variabilidade das saídas é desconhecida.
- A policy nunca foi aplicada nem testada em um cluster. A verificação cobriu apenas o texto da policy contra as regras da Aegis e o mapa de serviços.
- Os três modelos pertencem ao mesmo provedor (OpenAI): gerador e executor são modelos diferentes, mas não provedores diferentes.
- A captura da policy da rodada 2 é YAML inválido. Sua igualdade com a policy-v2.yaml se apoia em uma comparação de texto normalizado que ignora espaços, então não mostra indentação nem estrutura.

## 8. Itens pendentes
- Confirmar no cluster que os namespaces têm o label kubernetes.io/metadata.name: kubectl get ns --show-labels (PROPOSTO, não executado). Relacionado ao comentário ASSUMPTION: e aos vereditos UNVERIFIABLE E2 e E3 da rodada 2.
- Descartar outras NetworkPolicies em sentinel-prod que concedam mais acesso: kubectl get networkpolicy -n sentinel-prod (PROPOSTO, não executado). Também relacionado a E2 e E3.
- Atualizar o estado-do-projeto.md com o fechamento do CP-06 (passo D do fluxo).
- CP07: o prompt-v1.md é o candidato à biblioteca de prompts como versão 1.0.0. Se o prompt-p2-v2.md entra na biblioteca ficou em aberto; como prompt de biblioteca, precisaria de testes próprios.
- CP08 (concluído): prompt 1 testado contra os asserts com o promptfoo, com as saídas capturadas pela API; o conteúdo passou e a latência reprovou (ver a seção CP08 no fim deste arquivo).
- Nota do CP07: os dois prompts entraram na biblioteca como versão 1.0.0; o de verificação com n=1 (duas rodadas reais), como registra o README dele.

## CP08 · Testes determinísticos (promptfoo)

Status: executado de verdade (promptfoo 0.127.0, via `npx`). Resultados por chamada em `promptfoo-resultados.md`. O prompt não foi alterado.

### Config
- `promptfooconfig.yaml`, 1 caso (`sentinel-prod`), 2 chamadas por rodada; mesmos provedores (`openai:gpt-4.1-mini`, `google:gemini-3.5-flash-lite`). As entradas são os 3 arquivos de `inputs/` (manifesto permissivo, regras Aegis, mapa de serviços).
- Asserts: contém `kind: NetworkPolicy`, `policyTypes:`, `- Ingress`, `- Egress`, `app: forge`, `app: cerebro` e `app: relay`; não contém `- {}`; porta 5432 (Forge) e 9200 (Cerebro); toda regra (`- from:`, `- to:`, `ports:`) com comentário na mesma linha ou na linha de cima.
- Em todas: latência <= 5000 ms e custo <= US$ 0,01.

### Resultados (3 rodadas, 6 chamadas)
- gpt-4.1-mini: 0 de 3. Levou 13,5 a 14,5 s (689 a 727 tokens de saída); só reprovou em latência.
- gemini-3.5-flash-lite: 0 de 3. Duas chamadas levaram 7,96 s e 8,81 s (767 e 979 tokens), ambas reprovadas só em latência; a terceira deu HTTP 503 UNAVAILABLE ("high demand") e nenhum assert foi avaliado.
- Asserts de conteúdo: passaram em todas as 5 chamadas que completaram.
- Custo: US$ 0,0093 nas 6 chamadas (estimativa do promptfoo).

### Ajustes nos testes (o prompt não mudou)
- `render-prompt.js` lê os 3 inputs direto do disco. Com `file://` o promptfoo injetava o `.yaml` como JSON minificado (perdia os comentários) e o `.txt` sem a quebra de linha final. O render passou de 5811 para 6016 caracteres, igual ao esperado.
- Teste de controle offline: a saída de referência do CP06 passa em todos os asserts e o manifesto permissivo reprova em todos.
- O limite de 5 s não foi alterado para fazer o teste passar.

### Trade-off de modelo
A falha é estrutural: a saída tem 700 a 980 tokens, e a 50 a 85 tokens/s isso leva de 8 a 15 s. Rodada extra de comparação (6 chamadas, US$ 0,0426), fora do config oficial e com evidência fora do repo:
- gpt-5.4-nano: 5,80 s e 5,16 s (734 e 675 tokens, sem tokens de raciocínio); passou nos conteúdos e reprovou só por pouco em latência.
- gpt-4o-mini: 10,5 s e 8,6 s; na segunda chamada também reprovou no assert de comentários, que colocou inline em `- port:`.
- gemini-3.5-flash: 34,6 s e 66,3 s, US$ 0,0167 e 0,0227 por chamada (3408 e 5037 tokens de raciocínio), acima do limite de custo.
A escolha do modelo para o CI fica para o CP10.

### Pendências e limites
- Os asserts são textuais: não fazem parse do YAML nem validam a semântica das regras; o de comentário é estrito quanto à posição.
- `kubectl get ns --show-labels` e `kubectl get networkpolicy -n sentinel-prod` seguem PROPOSTOS, não executados.
- 3 rodadas, 1 caso: amostra pequena.
