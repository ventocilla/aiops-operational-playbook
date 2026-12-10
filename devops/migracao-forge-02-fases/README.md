---
nome: Fases da migração do Forge (elo 2 de 4)
descricao: Projeta fases incrementais e reversíveis de migração a partir do diagnóstico do elo 1, com a ordem definida pelas restrições dos dependentes, e devolve PRONTO ou BLOQUEADO
versao: 1.0.0
tags: [migração, pipeline, fases, cadeia-de-prompts, dados]
inputs:
  - nome: diagnosis
    descricao: Saída completa do elo 1 (migracao-forge-01-diagnostico), colada sem alterações
---

# Fases da migração do Forge (elo 2 de 4)

## Objetivo

Segundo elo da cadeia de migração do Forge. Recebe o diagnóstico completo do elo 1 e projeta uma sequência de fases incrementais, cada uma reversível, em que todos os dependentes continuam funcionando. A ordem das fases é definida pelas restrições dos dependentes registradas no diagnóstico. Quando o diagnóstico não traz o tamanho do bloco, o prompt não inventa um: oferece candidatos marcados PROPOSTO, com critérios de escolha, e registra a escolha final como LACUNA. Não altera o diagnóstico nem escreve passos de execução.

Posição na cadeia: elo 2 de 4. Recebe `{{diagnosis}}`, a saída completa do elo 1 (pasta `migracao-forge-01-diagnostico`), colada sem alterações. Se a entrada não for uma saída do elo 1, ou se o elo 1 estiver BLOQUEADO, o elo 2 devolve BLOQUEADO. A saída completa entra no placeholder `{{phases}}` do elo 3 (pasta `migracao-forge-03-verificacao-e-reversao`). A saída vem em português, com as seções `STATUS`, `FASES`, `RESTRIÇÕES DOS DEPENDENTES`, `LACUNAS ABERTAS` e `PREMISSAS`, mais `PARA DESBLOQUEAR` só quando o status é BLOQUEADO.

## Quando usar

- Depois de um elo 1 com `STATUS: PRONTO`, para transformar o diagnóstico em uma sequência de fases ordenada pelas restrições dos dependentes.
- Quando é preciso escolher o tamanho do bloco sem inventá-lo: o prompt devolve candidatos PROPOSTO, com os critérios de escolha, e deixa a decisão final registrada como LACUNA.
- Como entrada do elo 3, que verifica as fases. Com uma entrada BLOQUEADA o elo 2 repassa o bloqueio, e o caminho é responder ao que o elo 1 pede e rodar a cadeia de novo a partir dele.

## Exemplo de uso

Duas execuções reais (EXECUTADO DE VERDADE) deste prompt, com o Sonnet 5.5. A entrada não é repetida aqui: a execução 10 usou como `diagnosis` a saída completa da execução 9 do elo 1 ([`v4-elo1-run5-output.txt`](../migracao-forge-01-diagnostico/evidencias/runs/v4-elo1-run5-output.txt)) e a execução 13 usou a saída BLOQUEADO da execução 7 ([`v4-elo1-nopremises-output.txt`](../migracao-forge-01-diagnostico/evidencias/runs/v4-elo1-nopremises-output.txt)). Os números das execuções são os da tabela de [`curation.md`](../migracao-forge-01-diagnostico/evidencias/curation.md). As premissas por trás dessas saídas são do autor (SIMULADO).

Execução 10, `PRONTO` (`evidencias/runs/v4-elo2-output.txt`: 161 quebras de linha pelo `wc -l` e 162 linhas de texto, porque o arquivo não termina em quebra de linha). Trecho 1, o `STATUS` e a `Granularidade`, com três candidatos PROPOSTO, os critérios de escolha e a escolha final (linhas 1 a 10):

```text
STATUS: PRONTO

FASES:

Granularidade:
- PROPOSTO: 1 a 5 minutos de eventos do Relay por bloco (unidade: minutos de relógio por bloco). Limite inferior: custo de commit por bloco e tempo de processamento com volume pequeno (LACUNA 31). Limite superior: o atraso evento-até-tabela que o fluxo novo deve entregar (LACUNA 30), sempre dentro das 2 horas que Sentinel e Cerebro já toleram (PREMISSA 6, PREMISSA 9).
- PROPOSTO: 5 a 15 minutos por bloco (unidade: minutos de relógio por bloco). Limite inferior: LACUNA 31. Limite superior: LACUNA 30, dentro das 2 horas de PREMISSA 6 e PREMISSA 9. Também fica bem abaixo do ciclo de 60min do lote (FATO 1: o lote roda em cron a cada 60min).
- PROPOSTO: 15 a 30 minutos por bloco (unidade: minutos de relógio por bloco). Limite inferior: LACUNA 31. Limite superior: o último bloco de uma hora e a consolidação horária precisam caber nas 2 horas de PREMISSA 6 e PREMISSA 9 (LACUNA 30 e LACUNA 31). O bloco continua abaixo do ciclo de 60min do FATO 1.
- Critérios de escolha: frescor exigido por Sentinel e Cerebro (até 2h pelas PREMISSA 6 e PREMISSA 9; o alvo real é a LACUNA 30); volume de eventos do Relay (LACUNA 29); custo de commit por bloco e número de arquivos por partição horária (LACUNA 31); raio de falha do bloco (com FATO 4, um bloco falho refaz só aquele bloco, e a retenção de 4h da PREMISSA 14 limita o atraso recuperável, LACUNA 32); tempo entre o fim da hora e o fechamento da partição (último bloco mais consolidação). Ficam fora: blocos de 60min ou mais, que repetem o ciclo do lote (FATO 1) e contradizem o requisito de desenho 1 (FATO 8); e blocos por contagem de eventos, que não podem ser delimitados enquanto a LACUNA 29 estiver aberta.
- Escolha final: LACUNA 30 (NÃO-BLOQUEANTE no diagnóstico), com LACUNA 29 e LACUNA 31 como insumos. A ordem das fases, a compatibilidade com os dependentes e os pontos de reversão valem para os três candidatos. Onde o candidato muda uma condição, ela está escrita como condição na fase.
```

Trecho 2, o início da `FASE 1` (linhas 12 a 14). As cinco fases começam nas linhas 12, 22, 32, 42 e 52: consumo contínuo em sombra; fechamento horário em sombra e prova de equivalência; promoção das tabelas agregadas (expõe só o Sentinel); promoção das tabelas de eventos transformados (expõe Cerebro e billing); desligamento do lote, com o cron desativado e o job mantido.

```text
FASE 1 — Consumo contínuo em sombra
- Objetivo: provar que um consumidor contínuo lê o Relay em paralelo ao lote e processa em blocos pequenos as etapas por registro, sem expor nada aos dependentes.
- O que muda: entra um consumidor contínuo do Relay, com posição de leitura própria e separada da do lote (PROPOSTO). Ele aplica em blocos as etapas por registro, que são a maioria das 14 (PREMISSA 4; quais são, LACUNA 28). Grava o resultado em tabelas de preparação novas (PROPOSTO), particionadas pela hora do evento (PREMISSA 16), sem marcador de sucesso. Nenhuma tabela lida por Sentinel, Cerebro ou billing é tocada (PREMISSA 18). Os três candidatos de bloco são exercitados só aqui, em sombra, para medir volume e tempo por bloco (LACUNA 29, LACUNA 31).
```

A saída completa tem as seções `STATUS` (linha 1), `FASES` (3), `RESTRIÇÕES DOS DEPENDENTES` (62), `LACUNAS ABERTAS` (102) e `PREMISSAS` (138). `LACUNAS ABERTAS` termina com a LACUNA 34, criada neste elo (linha 136): se a promoção das tabelas agregadas, lidas pelo Sentinel, e a das tabelas de eventos transformados, lidas por Cerebro e billing, podem ser fases separadas. Foi classificada NÃO-BLOQUEANTE e nenhuma PREMISSA a cobre.

Execução 13, `BLOQUEADO` (`evidencias/runs/v4-elo2-blocked-output.txt`: 13 quebras de linha, 14 linhas de texto), com a saída BLOQUEADO do elo 1 como entrada. Trecho 3, as cinco primeiras linhas. Depois delas vêm nove bullets, um por LACUNA BLOQUEANTE (LACUNA 1 a 9), nas linhas 6 a 14, e nenhuma fase:

```text
STATUS: BLOQUEADO

PARA DESBLOQUEAR:
- Motivo: o elo 1 está BLOQUEADO
- Motivo: LACUNA BLOQUEANTE sem PREMISSA que a cubra
```

## Limitações conhecidas

- O caminho BLOQUEADO foi testado em uma única execução (a 13). Nela a saída trouxe dois `Motivo` (o do elo 1 BLOQUEADO e o de LACUNA BLOQUEANTE sem PREMISSA que a cubra), embora o passo 1 do prompt mande parar depois do primeiro. O caso de uma entrada que não é a saída do elo 1 não foi testado.
- Os três candidatos de tamanho de bloco (1 a 5, 5 a 15 e 15 a 30 minutos) são PROPOSTO. Nenhum foi medido, e a escolha final continua aberta na LACUNA 30.
- O prompt manda copiar `RESTRIÇÕES DOS DEPENDENTES`, `LACUNAS ABERTAS` e `PREMISSAS` ao pé da letra, mas essa cópia não foi conferida por diff.
- Dois defeitos de desenho destas fases só apareceram no elo 3: a fase sombra não media o ciclo do lote, e o faturamento lia dados do novo fluxo em produção sem nenhum portão antes da primeira leitura real (curadoria do elo 1, seção 6).
- Vale o que vale para o elo 1: as premissas são SIMULADO, todas as execuções usaram o Sonnet 5.5, sem repetir a mesma entrada, e a variância não foi medida.
- O corpo do prompt está em inglês porque é exatamente o texto que foi executado nos testes (exceção de idioma do repositório). A saída vem em português.

As evidências compartilhadas da cadeia (curadoria em português, meta-prompt, entradas e versões) ficam em `evidencias/` do primeiro elo: [`curation.md`](../migracao-forge-01-diagnostico/evidencias/curation.md). Esta pasta guarda só as próprias execuções, em `evidencias/runs/`.
