# CP05 - Curadoria (migração do Forge de lote para tempo real, cadeia de prompts)

## 1. Resultado

- Entrega: uma cadeia de quatro prompts parametrizáveis, executada à mão (a saída do elo N é colada no elo N+1). Sem agentes, ferramentas ou MCP.
- Versão final: V4. No repositório, cada elo é o `prompt.md` de uma pasta `migracao-forge-0N-*`, e o corpo dele é igual byte a byte ao `prompts-v4/eloN.md` original (só o frontmatter foi acrescentado). O texto completo da cadeia (`prompt-v4.md`) não foi versionado, porque é a junção dos quatro elos: a conferência com `diff` mostrou só 11 linhas acrescentadas (cabeçalhos `=== ELO N ===` e linhas em branco).
- Os quatro elos foram executados na V4 com saída real guardada (EXECUTADO DE VERDADE). As execuções do elo 1 estão em `runs/` desta pasta, e as dos elos 2 a 4 estão em `evidencias/runs/` da pasta de cada elo.
- Toda PREMISSA entregue ao elo 1 foi escrita pelo autor (SIMULADO). O plano só vale se essas premissas valerem. Nada sobre o Forge real foi medido.

## 2. Técnica e escolha de modelo

- Encadeamento de prompts (Prompt Chaining) na ordem Least-to-Most: diagnóstico, fases, verificação e reversão, plano executável. Cada elo é R-I-S-E zero-shot com uma só tarefa.
- Por que uma cadeia: os três requisitos (consumo contínuo, dependentes continuam funcionando, sem big-bang e reversível) pedem raciocínios de tipos diferentes. A cadeia separa o proponente (elo 2) do revisor cético (elo 3), então o desenho das fases não é avaliado pelo mesmo prompt que o escreveu.
- Contrato comum (rótulos em português): FATO, INFERÊNCIA, LACUNA (BLOQUEANTE ou NÃO-BLOQUEANTE), PREMISSA, PROPOSTO; o STATUS é PRONTO ou BLOQUEADO. Uma PREMISSA nunca vira FATO e precisa responder à mesma pergunta da LACUNA que cobre. Uma saída BLOQUEADO contém só `STATUS:` e `PARA DESBLOQUEAR:`.
- Gerador: Opus 5.5, esforço Alto (chamada única, a qualidade pesa mais). Executor: Sonnet 5.5, esforço Médio (execuções repetidas, modelo diferente do gerador). O cenário é fictício, então privacidade não foi restrição. Todos os chats rodaram fora do Projeto.
- Custo, latência e tokens NÃO foram medidos (interface de chat). Números reais só no CP08.

## 3. Versões do prompt

| Versão | Mudança | Situação |
|---|---|---|
| V1 | Gerada pelo Opus 5.5 (Alto) a partir de `meta-prompt.md` (70 linhas). Guardada sem edição; 476 linhas no disco contra 416 do original, porque o formatador do VS Code acrescentou linhas em branco (conteúdo não vazio conferido por hash de cada bloco). | Nunca executada. |
| V2 | V1 + 3 edições: a validade da entrada passa a ser definida por STATUS (PRONTO tem a lista de seções; BLOQUEADO tem só `STATUS:` e `PARA DESBLOQUEAR:`). A V1 tornava "inválida" uma entrada BLOQUEADO nos elos 2 a 4. | Execuções 1 a 4 (elo 1). |
| V3 | V2 + 5 edições distintas (8 linhas): a regra 2 foi relaxada para que uma LACUNA seja BLOQUEANTE só se nenhum desenho for possível nem como condição; os elos 2 e 3 foram ajustados para continuar coerentes. | Só o elo 1. Regressão reprovada. |
| V4 (final) | V3 + 2 edições (5 linhas): a regra 2 passa a perguntar se a resposta decide que um dependente continue funcionando ou que um passo seja reversível (BLOQUEANTE) ou apenas ajusta um parâmetro (NÃO-BLOQUEANTE). | Os quatro elos. |

A V2, a V3 e a V4 foram editadas à mão pelo chat orientador, não regeneradas pelo meta-prompt. Isso foge do meta-prompting puro e fica registrado como limitação. O texto completo de V1, V2 e V3 está em `versoes/`; a V4 é a junção dos quatro `prompt.md`.

## 4. O contrato entre os elos

| Elo | Placeholders | Seções da saída | O que carrega |
|---|---|---|---|
| 1 Diagnóstico | `{{forge_scenario}}`, `{{premises}}` | STATUS, FATOS, INFERÊNCIAS, LACUNAS, PREMISSAS, CONSUMO DOS DEPENDENTES | Origem de toda a numeração. |
| 2 Fases | `{{diagnosis}}` | STATUS, FASES (candidatos de tamanho de bloco + 5 fases), RESTRIÇÕES DOS DEPENDENTES, LACUNAS ABERTAS, PREMISSAS | LACUNAS, PREMISSAS e dependentes copiados literalmente (conferido por diff). Descarta FATOS e INFERÊNCIAS. Renomeia CONSUMO para RESTRIÇÕES. Pode acrescentar uma LACUNA (acrescentou a LACUNA 34). |
| 3 Verificação e reversão | `{{phases}}` | STATUS, FASES, COMPATIBILIDADE, PONTOS DE REVERSÃO, LACUNAS ABERTAS, PREMISSAS | FASES (52 linhas, diff vazio), LACUNAS e PREMISSAS. Descarta RESTRIÇÕES DOS DEPENDENTES. Acrescenta vereditos OK, RISCO ou DESCONHECIDO por fase e dependente, e Gatilho, Ação, Reconciliar e Confirmar por fase. |
| 4 Plano executável | `{{verified_phases}}` | STATUS, PLANO EXECUTÁVEL, CONDIÇÕES DO PLANO, LACUNAS A FECHAR ANTES DE EXECUTAR, RISCOS RESIDUAIS | LACUNAS com um "Fechar antes de" acrescentado (sem diff). Transforma fases em passos, checklists de go/no-go e passos de reversão. Lista toda PREMISSA com "vale para" e "se for falsa". |

Regra de bloqueio: verificada no elo 1 (execuções 1 a 4, 7 e 8) e no elo 2 (entrada BLOQUEADO devolveu BLOQUEADO). NÃO testada nos elos 3 e 4.

## 5. Evidência de execução (tudo EXECUTADO DE VERDADE; premissas SIMULADO)

| # | Prompt | Entrada | STATUS | Notas | Arquivos |
|---|---|---|---|---|---|
| 1 | V2 elo 1 | sem premissas | BLOQUEADO | 13 lacunas BLOQUEANTE. | `run1-elo1-*` |
| 2 | V2 elo 1 | 13 premissas | BLOQUEADO | 8 lacunas. A premissa 6 do autor (15 min) contradizia os FATOS. | `run2-elo1-*` |
| 3 | V2 elo 1 | 20 premissas | BLOQUEADO | 3 lacunas. Premissas 17 e 19 inconsistentes. | `run3-elo1-*` |
| 4 | V2 elo 1 | 23 premissas | BLOQUEADO | 3 lacunas. Tudo foi classificado como BLOQUEANTE. | `run4-elo1-*` |
| 5 | V3 elo 1 | 23 premissas | PRONTO | 125 linhas; 12 BLOQUEANTE (todas cobertas), 16 NÃO-BLOQUEANTE. | `v3-elo1-*` |
| 6 | V3 elo 1 | sem premissas | PRONTO | Regressão REPROVADA: 0 BLOQUEANTE, 15 NÃO-BLOQUEANTE. | `v3-elo1-nopremises-*` |
| 7 | V4 elo 1 | sem premissas | BLOQUEADO | 12 linhas, 9 BLOQUEANTE, ligadas ao requisito 2 ou 3. Passou. | `v4-elo1-nopremises-*` |
| 8 | V4 elo 1 | 23 premissas | BLOQUEADO | 2 bloqueios reais: a origem do conteúdo quando uma partição é reescrita; e a aritmética da premissa 23 (a reescrita pode terminar cerca de 3h40 depois da hora, fora da janela de 3h). | `v4-elo1-*` |
| 9 | V4 elo 1 | 24 premissas | PRONTO | 124 linhas, 33 lacunas (21 BLOQUEANTE, todas cobertas, e 12 NÃO-BLOQUEANTE, contadas por leitura). | `v4-elo1-run5-*` |
| 10 | V4 elo 2 | saída da 9 | PRONTO | 161 linhas, 5 fases, 3 candidatos de tamanho de bloco (PROPOSTO), nova LACUNA 34. | `v4-elo2-*` (pasta do elo 2) |
| 11 | V4 elo 3 | saída da 10 | PRONTO | 171 linhas; 15 vereditos: 3 OK, 12 RISCO, 0 DESCONHECIDO; 5 pontos de reversão. | `v4-elo3-*` (pasta do elo 3) |
| 12 | V4 elo 4 | saída da 11 | PRONTO | 291 linhas; 4 seções; 51 marcas PROPOSTO. | `v4-elo4-*` (pasta do elo 4) |
| 13 | V4 elo 2 | saída BLOQUEADO da 7 | BLOQUEADO | Repassou o bloqueio e não inventou fase. | `v4-elo2-blocked-*` (pasta do elo 2) |

A coluna Arquivos foi acrescentada no CP07. Cada execução tem um `*-prompt.txt` (o texto enviado) e um `*-output.txt` (a saída real). O mapeamento foi conferido pelo número de linhas: o prompt do elo 1 tem 122 linhas sem premissas e 122 - 1 + N com N premissas (134, 141, 144 e 145 para 13, 20, 23 e 24), e os prompts dos elos 2 a 4 têm o tamanho do prompt do elo menos 1 mais o da saída anterior, com 1 linha a mais em cada ligação (por exemplo, 241 contra 240 no elo 2).

## 6. O que a evidência mostra

- O mecanismo de bloqueio funciona nos elos 1 e 2: sem premissas dá BLOQUEADO, e premissas que respondem à pergunta dão PRONTO.
- A regra 2 é a parte frágil. A V2 bloqueou tudo. A V3 não bloqueou nada (o teste "pode ser carregada como condição" é sempre verdadeiro). A V4 separa "decide a viabilidade" de "ajusta um parâmetro" e passou nos dois testes, mas em uma única execução cada.
- O elo 3 cumpriu o papel de portão rigoroso. Achou dois defeitos reais de desenho no elo 2 que o próprio elo 2 não viu: a fase sombra não media o ciclo do lote, e o faturamento lia dados do novo fluxo em produção sem nenhum portão antes da primeira leitura real. O elo 4 transformou os dois em passos e verificações do plano.
- A cadeia também funciona como verificador de consistência das premissas: em três execuções o modelo achou falhas nas premissas do autor (premissa 6 na execução 2, premissas 17 e 19 na execução 3, premissa 23 na execução 8).

## 7. Fraquezas

1. A classificação é instável entre versões do prompt e foi julgada em uma execução por caso. Cada rodada de premissas trouxe novas lacunas de segunda ordem, como capacidades do warehouse e a referência de retenção.
2. Depois do elo 1, as referências numeradas a FATO e INFERÊNCIA deixam de ter definição na saída (os elos 2 a 4 descartam essas seções). Só PREMISSAS e LACUNAS são carregadas.
3. No elo 4, os prazos "Fechar antes de" contradizem os passos. A LACUNA 28 vence antes da fase 1, mas o passo 4 da fase 1 e o passo 1 da fase 2 a tratam como aberta. A LACUNA 25 vence antes da fase 1, mas a fase 4 usa a hora do faturamento como desconhecida. A LACUNA 32 vence antes da fase 1, mas o passo 2 da fase 5 a trata como aberta. Esses prazos são inventados pelo elo, sem apoio na entrada.
4. O elo 4 deixa "decisões a tomar" nos passos sem registrá-las como LACUNAS: reagregar a partir dos eventos ou somar agregados já fechados, a cadência de reabertura e o sinal de início do faturamento.
5. O elo 4 acrescenta passos além do texto das fases (por exemplo, o passo 12 da fase 2), e o formato da saída varia entre execuções, com um deslize de português ("a frescor").
6. Dois detalhes do material: a linha 24 de `premises-run5.txt` não tem o prefixo "Assumo que", e o formatador do VS Code deslocou a indentação da V1 (476 linhas no disco contra 416 no original).
7. Todas as execuções usaram o Sonnet 5.5, sem verificação com outro modelo e sem repetição da mesma entrada.

## 8. Não testado ou não medido

- O caminho BLOQUEADO nos elos 3 e 4 não foi testado.
- A variância entre repetições da mesma entrada não foi medida.
- A passagem literal das fases verificadas no elo 4 não foi conferida por diff.
- Custo, latência e tokens não foram medidos.
- Nada aqui é fato sobre o Forge, o Relay, o Sentinel, o Cerebro ou o faturamento reais: tudo isso são PREMISSAS (SIMULADO).

## 9. Para o CP07 e uma possível V5 (PROPOSTO, não executada)

- Biblioteca: os quatro prompts de `prompts-v4/` entram como 1.0.0, cada um com seus parâmetros (`forge_scenario` e `premises` no elo 1; depois `diagnosis`, `phases` e `verified_phases`).
- V5 (PROPOSTO): corrigir as fraquezas 3 e 4, alinhando os prazos "Fechar antes de" aos passos e registrando como LACUNA as decisões a tomar que o elo 4 deixa soltas.

## Nota do CP07

- Tradução: o original estava em inglês. Esta versão está em pt-BR, exceto o corpo dos prompts, que continua em inglês (exceção das convenções do repositório).
- Além da tradução, o CP07 acrescentou a coluna Arquivos da seção 5, os caminhos do repositório e a localização das execuções. `prompts-v4/eloN.md` corresponde ao `prompt.md` de cada pasta.
