# CP04 - Curadoria (prompt de decisão de backpressure do Relay)

## Entrega
- Prompt entregue: V2 (`../prompt.md`; o V1 está em `prompt-v1.md`). Entra no CP07 como versão 1.0.0.
- Parâmetros: `{{system_state}}` e `{{constraints}}`, cada um dentro de uma tag própria no prompt.

## Decisões
- a) Dois parâmetros, porque o estado do sistema e as restrições mudam de forma independente.
- b) Framework R-I-S-E, zero-shot, com um roteiro de raciocínio de 8 passos: critérios (rígidos e flexíveis), lacunas e suposições, 3 a 4 estratégias candidatas de famílias diferentes, matriz de decisão, eliminação visível, trade-offs, recomendação com confiança, limites e riscos.
- c) Reuso: nenhum nome ou número do Relay no prompt. Os critérios saem de `{{constraints}}` na hora da execução. O texto dentro das tags é tratado como dado (proteção contra injeção).

## Modelos
- Gerador: Opus 5.5, esforço Extra (nível forte). Rodado em um chat DENTRO do Projeto, então o gerador teve o contexto do Projeto. Foi considerado aceitável e fica registrado como ressalva ao isolamento.
- Executor: Kimi, Instantâneo / esforço Alto (nível leve). Os modelos fortes do Kimi (K3.1 Pro, K3, K2.8 Preview) estavam bloqueados por um aviso de congestionamento na interface gratuita. Limitação: os resultados vêm só do nível leve.
- O seletor da execução 2 foi informado pelo autor como Instantâneo / Alto, sem captura de tela.
- Gerador e executor são modelos diferentes. Uma entrada por chat.

## Execução (real, interface do Kimi)
- run1: V1 sobre o cenário do Relay. run2: V2 sobre o mesmo cenário.
- Arquivos: `runs/run1-input.txt`, `run1-output.txt`, `run2-input.txt`, `run2-output.txt`. As entradas são o V1 e o V2 com os dois blocos reais colados nas linhas 11 e 16 (conferido byte a byte no CP07). As saídas foram convertidas de CRLF para LF, com conteúdo igual.

## Fraquezas do V1 vistas na run1
- Rótulos fixos (`Hard`, `Soft`, `Type unclear`, `absent`) ficaram em inglês dentro de uma resposta em português.
- Uma suposição transformou um critério `Hard` em `Meets`.
- Incoerência entre duas estratégias na matriz (S2 x S3).
- Orçamento tratado como critério `Hard`: o scale-out foi eliminado nas duas execuções.

## V1 -> V2 (duas edições cirúrgicas, conferidas com diff: 66c66 e 127c127)
- Linha 66: para um critério `Hard`, `Meets`/`Fails` precisa se apoiar em um fato declarado; uma suposição sozinha dá `Unknown`.
- Linha 127: lista explícita dos rótulos fixos, que não devem ser escritos em inglês a menos que a resposta seja em inglês.

## run1 vs run2
- Rótulos: quase todos traduzidos na run2 (restaram um cabeçalho "Candidate" e um "Soft").
- A edição 1 foi só em parte obedecida pelo executor leve: o C3 "Atende [A5]" para S1 e S4 e o S3 "Falha [A6]" ainda se apoiam em suposições.
- A confiança caiu para `Low` e a recomendação ficou condicional (S1, priorização), com condições de revisão.
- A incoerência S2 x S3 não apareceu na run2. A aritmética está correta nas duas execuções.
- Limites: n=1 por versão; o conjunto de candidatas mudou entre as execuções, então não dá para atribuir com certeza as diferenças às edições.

## Fraquezas restantes / possível V3 (não feito)
- Incluir "Candidate" na lista de rótulos fixos.
- Dado de custo ausente em um critério `Hard` deve dar `Unknown`.
- Proibir uma candidata que viola um critério `Hard` por definição.

## Notas
- O `prompt-v1.md` tem 138 linhas no disco contra 120 revisadas: só linhas em branco acrescentadas pelo formatador do VS Code (104 linhas não vazias, sem barras invertidas).
- Privacidade: interface gratuita do Kimi. As fontes divergem sobre o uso dos dados para treino; servidores na China continental segundo a central de ajuda. Só foram enviados dados fictícios do Relay.
- API do Kimi / promptfoo (para o CP08): o promptfoo documenta um provedor Moonshot (compatível com OpenAI). NÃO foi validado em execução. A API é paga por uso, com recarga mínima de US$1; decidir só se for necessário.
- Latência, custo e tokens NÃO foram medidos (interface de chat). Números reais só no CP08.
- Nota do CP07: esta curadoria foi traduzida do inglês para pt-BR ao migrar para o repositório, sem mudar os fatos. O texto do prompt continua em inglês, pela exceção registrada no `CLAUDE.md`.
