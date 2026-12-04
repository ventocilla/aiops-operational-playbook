# CP01 · Curadoria (status: encerrado)

## Framework e técnica

- R-I-S-E (Role, Input, Steps, Expectation): o problema de triagem se encaixa direto nele.
- Zero-shot: os exemplos oficiais são entradas de teste; embuti-los faria o prompt decorar casos em vez de generalizar.
- Parâmetro único `{{cluster_snapshot}}`: quem está de plantão cola get, describe e logs juntos, e o prompt correlaciona as fontes internamente.
- Snapshot delimitado e declarado como dado, para mitigar prompt injection via linhas de log.

## Modelos

- V1 gerado com Opus 5.5 (esforço alto) via meta-prompt: meta-prompting se beneficia de raciocínio mais forte, e é uma única chamada.
- Executado com Haiku 5.5 (esforço baixo): pequeno e barato, mais próximo do que o gate do Promptfoo no CP08 vai precisar.
- Latência, custo e tokens NÃO foram medidos (execução em chat, sem instrumentação). Os números reais vêm no CP08.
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
