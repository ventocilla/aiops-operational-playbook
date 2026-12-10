---
nome: Plano executável da migração do Forge (elo 4 de 4)
descricao: Consolida as fases verificadas em um plano executável e reversível, com checklist go/no-go e reversão por fase, mais condições, lacunas a fechar e riscos residuais, e devolve PRONTO ou BLOQUEADO
versao: 1.0.0
tags: [migração, plano, go-no-go, reversão, cadeia-de-prompts]
inputs:
  - nome: verified_phases
    descricao: Saída completa do elo 3 (migracao-forge-03-verificacao-e-reversao), colada sem alterações
---

# Plano executável da migração do Forge (elo 4 de 4)

## Objetivo

Último elo da cadeia de migração do Forge. Recebe a saída do elo 3 e consolida as fases verificadas em um plano executável e reversível, para a equipe de operações seguir passo a passo. Para cada fase traz pré-condições, passos, um checklist go/no-go e os passos de reversão. Depois traz as condições do plano (uma por PREMISSA), as LACUNAS a fechar antes de executar e os riscos residuais. Não redesenha fases, não muda veredictos, nunca fecha uma LACUNA e nunca transforma uma PREMISSA em FATO.

Posição na cadeia: elo 4 de 4. Recebe `{{verified_phases}}`, a saída completa do elo 3 (pasta `migracao-forge-03-verificacao-e-reversao`), colada sem alterações. Se a entrada não for uma saída do elo 3, se o elo 3 estiver BLOQUEADO ou se a saída do elo 3 estiver incompleta, o elo 4 devolve BLOQUEADO. A saída deste elo é o plano final e não alimenta outro elo. Vem em português, com as seções `STATUS`, `PLANO EXECUTÁVEL`, `CONDIÇÕES DO PLANO`, `LACUNAS A FECHAR ANTES DE EXECUTAR` e `RISCOS RESIDUAIS`, mais `PARA DESBLOQUEAR` só quando o status é BLOQUEADO.

## Quando usar

- Depois de um elo 3 com `STATUS: PRONTO`, para transformar as fases verificadas em um plano que a equipe de operações possa seguir e, se preciso, desfazer.
- Quando é preciso saber, antes de começar, o que precisa estar fechado (as LACUNAS e as PREMISSAS de cada fase), como decidir entre avançar e parar (checklist go/no-go) e que riscos continuam abertos.
- Como último passo da cadeia. Com uma entrada BLOQUEADA o prompt manda repassar o bloqueio (caminho não testado), e o caminho é voltar ao elo indicado em `PARA DESBLOQUEAR` e rodar a cadeia de novo a partir dele.

## Exemplo de uso

Uma execução real (EXECUTADO DE VERDADE) deste prompt, com o Sonnet 5.5: a execução 12 da tabela de [`curation.md`](../migracao-forge-01-diagnostico/evidencias/curation.md). A entrada não é repetida aqui: foi a saída completa da execução 11 do elo 3 ([`v4-elo3-output.txt`](../migracao-forge-03-verificacao-e-reversao/evidencias/runs/v4-elo3-output.txt)), e o texto enviado está em `evidencias/runs/v4-elo4-prompt.txt`. As premissas por trás dessas saídas são do autor (SIMULADO).

Saída real (`evidencias/runs/v4-elo4-output.txt`: 291 quebras de linha pelo `wc -l` e 292 linhas de texto, porque o arquivo não termina em quebra de linha). Trecho 1, o começo do bloco da `FASE 1`, com as pré-condições (linhas 5 a 13):

```text
FASE 1 — Consumo contínuo em sombra

Pré-condições:
- Condição de entrada: a PREMISSA 1 foi conferida na prática. Um consumidor de teste lê o Relay enquanto o lote roda e não altera a posição de leitura do lote nem o resultado dele.
- Condição de entrada: o lugar onde o lote guarda sua posição de leitura está identificado (LACUNA 32).
- Condição de entrada: a linha de base do lote está registrada por 3 dias (PROPOSTO), com a duração do ciclo e a hora em que cada marcador aparece.
- LACUNAS a fechar antes de iniciar, confirmando a PREMISSA que cada uma cobre: LACUNA 1, LACUNA 2, LACUNA 3, LACUNA 4, LACUNA 5, LACUNA 6, LACUNA 11, LACUNA 14, LACUNA 18, LACUNA 19, LACUNA 21, LACUNA 22, LACUNA 23, LACUNA 24, LACUNA 25, LACUNA 28 e LACUNA 32.
- PREMISSAS das quais a fase depende: PREMISSA 1, PREMISSA 3, PREMISSA 4, PREMISSA 6, PREMISSA 8, PREMISSA 9, PREMISSA 11, PREMISSA 12, PREMISSA 14, PREMISSA 15, PREMISSA 16, PREMISSA 18, PREMISSA 21.
- Primeira fase: não há fase anterior.
```

Trecho 2, o fim do bloco da `FASE 1`: o `Checklist go/no-go` e os `Passos de reversão` (linhas 28 a 41). Antes deles, a `FASE 1` tem 11 passos (linhas 16 a 26):

```text
Checklist go/no-go:
- Por 24 horas consecutivas (PROPOSTO), o atraso de consumo ficou abaixo de 2h (PROPOSTO: metade da retenção de 4h da PREMISSA 14)?
- A duração do ciclo do lote e a hora dos marcadores ficaram a até 5 minutos (PROPOSTO) da linha de base de 3 dias?
- Por hora de evento, os identificadores distintos na preparação reconciliam com a tabela de eventos transformados do lote, com diferença zero ou explicada (PROPOSTO)?
- As medições de volume e de tempo por bloco estão registradas para os três candidatos?
- RISCO FASE 1 × billing: em todos os dias da janela, as 24 partições do dia anterior tinham marcador antes do início do billing (horário conforme a LACUNA 25), sem o consumidor ter atrasado o último marcador do dia?
- O Gatilho da FASE 1 (PONTOS DE REVERSÃO) não disparou?
- Todos os itens acima são sim? Qualquer não é NO-GO: não avançar. Se o Gatilho disparou, executar os passos de reversão.

Passos de reversão:
Gatilho: a PREMISSA 1 é desmentida (a posição de leitura ou o resultado do lote muda por causa do consumidor), ou a duração do ciclo ou a hora de um marcador do lote passa de 5 minutos (PROPOSTO) da linha de base de 3 dias.
1. Parar o consumidor, apagar as tabelas de preparação e apagar a posição de leitura própria do consumidor (PROPOSTO). Conferir que a posição do lote ficou como estava (LACUNA 32).
2. Reconciliar: nada foi gravado para Sentinel, Cerebro e billing. Se um ciclo do lote foi afetado, o ciclo seguinte sobrescreve a partição inteira (PREMISSA 3). Conferir que as partições do dia anterior fecharam com marcador antes do billing (LACUNA 25).
3. Confirmar: consumidor parado e tabelas de preparação ausentes. Ciclos e marcadores do lote voltam a até 5 minutos (PROPOSTO) da linha de base. Sentinel e Cerebro sem erro novo, e a execução seguinte do billing sem reprocessamento.
```

Trecho 3, o começo de `RISCOS RESIDUAIS` (linhas 270 a 273):

```text
RISCOS RESIDUAIS:

- Risco: o consumidor atrasa o lote e o último marcador do dia atrasa; o billing inicia com partição do dia anterior sem marcador, e os 5 minutos PROPOSTO não têm apoio contra uma folga desconhecida. Fases: FASE 1. Origem: COMPATIBILIDADE FASE 1 × relatórios de billing da Pepper (RISCO); LACUNA 24, LACUNA 25. Mitigação no plano: check RISCO FASE 1 × billing do checklist da FASE 1; Gatilho e passos de reversão da FASE 1.
- Risco: o lote atrasa por disputa de capacidade com os jobs-sombra e a hora fica sem marcador além das 2h toleradas pelo Sentinel. Fases: FASE 2. Origem: COMPATIBILIDADE FASE 2 × Sentinel (RISCO); LACUNA 31. Mitigação no plano: check RISCO FASE 2 × Sentinel; passo 12 e Gatilho da FASE 2, com reversão.
```

A saída completa tem as seções `STATUS` (linha 1), `PLANO EXECUTÁVEL` (3), `CONDIÇÕES DO PLANO` (206), `LACUNAS A FECHAR ANTES DE EXECUTAR` (233) e `RISCOS RESIDUAIS` (270). O `PLANO EXECUTÁVEL` tem cinco blocos, um por fase (linhas 5, 43, 83, 128 e 167), cada um com `Pré-condições`, `Passos`, `Checklist go/no-go` e `Passos de reversão`. Não há `PARA DESBLOQUEAR`, porque o status foi PRONTO.

## Limitações conhecidas

- Os prazos "Fechar antes de" contradizem alguns passos, e esses prazos são atribuídos pelo elo, sem apoio na entrada (curadoria do elo 1, seção 7, item 3). No bloco da `FASE 1`, a pré-condição da linha 11 manda fechar a LACUNA 28 antes de iniciar, mas o passo 4 (linha 19) a trata como aberta.
- O elo deixa "decisões a tomar" nos passos sem registrá-las como LACUNAS e acrescenta passos além do texto das fases (curadoria do elo 1, seção 7, itens 4 e 5).
- O caminho BLOQUEADO deste elo não foi testado: só há uma execução, e deu PRONTO.
- A passagem literal das fases verificadas e das LACUNAS do elo 3 para este plano não foi conferida por diff.
- Nenhum valor PROPOSTO foi validado. A própria saída os lista em `RISCOS RESIDUAIS`, por exemplo os 5 minutos de tolerância da `FASE 1` (linha 272) e os valores das `FASES` 3, 4 e 5 (fim do arquivo).
- O plano nunca foi executado: o cenário e as premissas são fictícios (SIMULADO), todas as execuções usaram o Sonnet 5.5 e a variância não foi medida.
- O corpo do prompt está em inglês porque é exatamente o texto que foi executado nos testes (exceção de idioma do repositório). A saída vem em português.

As evidências compartilhadas da cadeia (curadoria em português, meta-prompt, entradas e versões) ficam em `evidencias/` do primeiro elo: [`curation.md`](../migracao-forge-01-diagnostico/evidencias/curation.md). Esta pasta guarda só as próprias execuções, em `evidencias/runs/`.
