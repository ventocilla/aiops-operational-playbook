# CP01 · Curadoria (status: encerrado)

## Framework e técnica

- R-I-S-E (Role, Input, Steps, Expectation): o problema de triagem se encaixa direto nele.
- Zero-shot: os exemplos oficiais são entradas de teste; embuti-los faria o prompt decorar casos em vez de generalizar.
- Parâmetro único `{{cluster_snapshot}}`: quem está de plantão cola get, describe e logs juntos, e o prompt correlaciona as fontes internamente.
- Snapshot delimitado e declarado como dado, para mitigar prompt injection via linhas de log.

## Modelos

- V1 gerado com Opus 5.5 (esforço alto) via meta-prompt: meta-prompting se beneficia de raciocínio mais forte, e é uma única chamada.
- Executado com Haiku 5.5 (esforço baixo): pequeno e barato, mais próximo do que o gate do Promptfoo no CP08 vai precisar.
- Latência, custo e tokens NÃO foram medidos no CP01 (execução em chat, sem instrumentação); foram medidos no CP08 (ver a seção CP08 no fim deste arquivo).
- Os dados são fictícios. Em produção, hostnames, namespaces e nomes de tenant seriam sanitizados antes do envio a um provedor externo.

## Resultados (execuções reais do V1, Haiku 5.5, esforço baixo)

- Entrada 1: pod e causa corretos (OOMKilled corroborado pelos logs).
- Entrada 2: os dois pods e as duas causas corretos (tag 2.9.2 / Insufficient cpu).
- Entrada 3: Formato B, sem falso positivo, reinício antigo tratado como informativo.

## Fraquezas encontradas no V1

1. Fato fora do snapshot na inferência ("o irmão saudável roda outra versão", Entrada 2).
2. NOTES especulativas ("a réplica foi recriada recentemente", Entrada 1).
3. Confiança High com uma única fonte (Entrada 2).
4. Vocabulário solto: `[logs --previous]`, `(read-only)`, `Missing` preenchido quando a causa estava determinada.
5. Comandos gerados pelo modelo (ex.: jsonpath) não são verificados contra o snapshot.

## V2 (proposto, NÃO executado)

Seis edições mínimas, conferidas contra o diff real entre V1 e V2. Cada uma corrige uma das fraquezas 1 a 4:

- Fraqueza 1: a checagem de rastreabilidade passa a cobrir a inferência (nenhum fato sobre outros pods, versões, imagens, nós ou histórico que o snapshot não mostre).
- Fraqueza 2: `NOTES` restritas a observações literais ou lacunas declaradas, nos dois formatos, sem hipóteses.
- Fraqueza 3: confiança definida pelo número de fontes distintas (High: pelo menos duas; Medium: exatamente uma), com a justificativa nomeando as fontes.
- Fraqueza 4: vocabulário fixo das tags de fonte (`[logs]` mesmo com `--previous` ou `--tail`).
- Fraqueza 4: sem rótulo em ações de leitura, só `(mutating)` nas que mudam estado.
- Fraqueza 4: `Missing` só quando a causa provável é "insufficient evidence".

A fraqueza 5 não tem edição no V2.

Efeito esperado: a Entrada 2 cai para Medium e a Entrada 1 continua em High. Não verificado até reexecutar.

## Notas para os próximos checkpoints

- CP07: o V1 entra como 1.0.0; o V2 seria 1.1.0 só depois de validado.
- CP08: o veredito da Entrada 3 contém a palavra "problematic" ("No problematic pods found"), então a verificação deve checar a frase do veredito e a ausência de blocos `[1]`, não um not-contains simples.
- O idioma da saída é inglês: registrar como limitação para plantonistas que falam português.

## CP08 · Testes determinísticos (promptfoo)

Status: executado de verdade (promptfoo 0.127.0, via `npx`). Resultados completos por chamada em `promptfoo-resultados.md`. O prompt V1 não foi alterado (o `prompt-v2-proposto-nao-testado.md` não entra nos testes).

### Config
- `promptfooconfig.yaml`, 3 casos (entrada1 a entrada3, em `inputs/`), 6 chamadas por rodada; mesmos provedores do nota-de-triagem (`openai:gpt-4.1-mini`, `google:gemini-3.5-flash-lite`).
- Asserts por entrada: entrada1, pod `sentinel-api-7d9c8b6f4-h4m2t` e regex `OOM-?[Kk]illed`; entrada2, os pods `sentinel-api-7d9c8b6f4-zzp10` e `sentinel-ingest-8f7a9c5b-4dkqm`, `ImagePullBackOff`, `2.9.2` e `Insufficient cpu`; entrada3, a frase `VERDICT: No problematic pods found in the snapshot.` e nenhuma linha começando com `[1]`.
- Em todas: latência <= 5000 ms e custo <= US$ 0,01.

### Resultados (3 rodadas, 18 chamadas)
- Asserts de conteúdo: 18 de 18 passaram, nos dois fornecedores. A única causa de reprovação foi latência (8 chamadas; nenhuma de custo ou de conteúdo).
- gpt-4.1-mini: 3 de 9. Entradas 1 e 2 reprovaram em 6 de 6 (6,99 a 9,06 s, com 464 a 652 tokens de saída); a entrada 3 passou em 3 de 3 (2,4 a 2,9 s, ~150 tokens).
- gemini-3.5-flash-lite: 7 de 9. Reprovou uma vez na entrada 1 (5,07 s) e uma na entrada 2 (6,39 s); as demais ficaram entre 0,9 e 2,2 s.
- Custo: US$ 0,0236 nas 18 chamadas (estimativa do promptfoo); máximo de US$ 0,0018 por chamada.

### Ajustes nos testes (o prompt não mudou)
- `render-prompt.js`: cópia do helper do nota-de-triagem (remove o frontmatter e preenche `{{cluster_snapshot}}`). O render foi comparado byte a byte com o texto esperado nas 3 entradas (9054, 9068 e 8407 caracteres, iguais).
- A frase de veredito do assert da entrada 3 vem do próprio prompt (ele a exige literalmente), e não do estilo de um modelo. O `[1]` é ancorado no início da linha (`^\[1\]`) porque as evidências usam tags como `[get pods]` e `[describe]`.
- Cobertura conferida no JSON: 4 asserts na entrada 1, 3 na entrada 2 e 4 na entrada 3, ou seja, os asserts de cada caso se somam aos de latência e custo.
- O limite de 5 s não foi alterado para fazer o teste passar.

### Trade-off de modelo
Aqui o quadro se inverte em relação ao nota-de-triagem: com saídas de 400 a 650 tokens, o gpt-4.1-mini (~50 a 85 tokens/s) não cabe em 5 s (cabem aproximadamente 270 a 420 tokens), então a falha é estrutural. O Gemini lite, quando responde bem, é bem mais rápido (~2 s para 400 a 500 tokens), mas oscila: as duas falhas não têm relação com o tamanho da saída. A escolha do modelo para o CI fica para o CP10. Descobertas gerais (frontmatter, cache, custo): ver `../../nota-de-triagem/evidencias/curation.md`.

### Pendências e limites
- Os asserts checam a presença dos pods e das causas, não se o diagnóstico está certo, e a entrada 3 não checa o conteúdo de NOTES.
- 3 rodadas por config: amostra pequena.
