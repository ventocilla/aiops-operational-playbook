---
nome: Verificação e reversão da migração do Forge (elo 3 de 4)
descricao: Verifica a compatibilidade de cada fase com cada dependente e define os pontos de reversão de cada fase, sem alterar as fases, e devolve PRONTO ou BLOQUEADO
versao: 1.0.0
tags: [migração, pipeline, verificação, reversão, cadeia-de-prompts]
inputs:
  - nome: phases
    descricao: Saída completa do elo 2 (migracao-forge-02-fases), colada sem alterações
---

# Verificação e reversão da migração do Forge (elo 3 de 4)

## Objetivo

Terceiro elo da cadeia de migração do Forge, o revisor cético. Recebe a saída do elo 2 e, para cada par fase × dependente, dá um veredicto de compatibilidade (OK, RISCO ou DESCONHECIDO) com a evidência em que se apoia. Para cada fase define o ponto de reversão: gatilho, ação de reversão, o que reconciliar depois e como confirmar. Parte do princípio de que uma fase pode ferir um dependente até a evidência mostrar o contrário. Nunca reescreve, reordena nem conserta fases: quando uma fase está errada, bloqueia e devolve ao elo 2.

Posição na cadeia: elo 3 de 4. Recebe `{{phases}}`, a saída completa do elo 2 (pasta `migracao-forge-02-fases`), colada sem alterações. Se a entrada não for uma saída do elo 2, ou se o elo 2 estiver BLOQUEADO, o elo 3 devolve BLOQUEADO. A saída completa entra no placeholder `{{verified_phases}}` do elo 4 (pasta `migracao-forge-04-plano-executavel`). A saída vem em português, com as seções `STATUS`, `FASES`, `COMPATIBILIDADE`, `PONTOS DE REVERSÃO`, `LACUNAS ABERTAS` e `PREMISSAS`, mais `PARA DESBLOQUEAR` só quando o status é BLOQUEADO.

## Quando usar

- Depois de um elo 2 com `STATUS: PRONTO`, para testar as fases contra cada dependente antes de transformá-las em um plano.
- Quando é preciso saber, fase a fase, como voltar atrás: o gatilho que ordena a reversão, o que fazer, o que reconciliar e como confirmar.
- Como porta antes do elo 4. Se o elo 3 bloquear, o caminho é voltar ao elo indicado em `PARA DESBLOQUEAR` (o elo 2, no caso de fases incompatíveis) e rodar a cadeia de novo a partir dele.

## Exemplo de uso

Uma execução real (EXECUTADO DE VERDADE) deste prompt, com o Sonnet 5.5: a execução 11 da tabela de [`curation.md`](../migracao-forge-01-diagnostico/evidencias/curation.md). A entrada não é repetida aqui: foi a saída completa da execução 10 do elo 2 ([`v4-elo2-output.txt`](../migracao-forge-02-fases/evidencias/runs/v4-elo2-output.txt)), e o texto enviado está em `evidencias/runs/v4-elo3-prompt.txt`. As premissas por trás dessas saídas são do autor (SIMULADO).

Saída real (`evidencias/runs/v4-elo3-output.txt`: 171 quebras de linha pelo `wc -l` e 172 linhas de texto, porque o arquivo não termina em quebra de linha). Trecho 1, os três primeiros veredictos de `COMPATIBILIDADE` (linhas 64 a 66):

```text
- FASE 1 × Sentinel: OK. Razão: a fase só grava em tabelas de preparação novas e o lote segue como único escritor das tabelas lidas, então não há dado duplicado, faltante, tardio ou parcial novo. A única via de dano é o consumidor interferir no lote, o que a condição de entrada confere na prática e a condição de saída mede (ciclo e marcadores dentro de 5 minutos da linha de base, PROPOSTO, contra tolerância de 2h). Reversão no meio: parar o consumidor não deixa rastro nas tabelas lidas. Evidência: FATO 3, FATO 5, PREMISSA 1, PREMISSA 6, PREMISSA 18, INFERÊNCIA 7, FASE 1 (condição de entrada e de saída).
- FASE 1 × Cerebro: OK. Razão: as tabelas de eventos transformados não são tocadas, o marcador e o fechamento horário seguem do lote, e a mesma conferência de interferência vale. Reversão no meio não deixa rastro. Evidência: FATO 6, PREMISSA 1, PREMISSA 8, PREMISSA 9, PREMISSA 18, INFERÊNCIA 10, FASE 1 (condição de entrada e de saída).
- FASE 1 × relatórios de billing da Pepper: RISCO. Razão: nenhuma tabela lida muda, mas, se o consumidor atrasar o lote, o último marcador do dia pode atrasar. O billing assume as 24 partições fechadas e só roda depois do fechamento (PREMISSA 11, PREMISSA 12), e o horário de início e o do fechamento do dia são desconhecidos, então a folga é desconhecida e os 5 minutos PROPOSTO não têm apoio contra ela. Falha: o billing inicia com partição do dia anterior ainda sem marcador. Evidência: FATO 7, LACUNA 24, LACUNA 25, PREMISSA 1, PREMISSA 11, PREMISSA 12, FASE 1 (condição de saída).
```

Trecho 2, o ponto de reversão da `FASE 1` em `PONTOS DE REVERSÃO` (linhas 82 a 86):

```text
FASE 1 — Consumo contínuo em sombra
- Gatilho: a PREMISSA 1 é desmentida (a posição de leitura ou o resultado do lote muda por causa do consumidor), ou a duração do ciclo ou a hora de um marcador do lote passa de 5 minutos (PROPOSTO) da linha de base de 3 dias.
- Ação de reversão: parar o consumidor e apagar as tabelas de preparação, como na fase. Apagar também a posição de leitura própria do consumidor (PROPOSTO) e conferir que a posição do lote ficou como estava (LACUNA 32).
- O que reconciliar depois: Sentinel, Cerebro e billing: nada foi gravado para eles. Se um ciclo do lote foi afetado, o ciclo seguinte sobrescreve a partição inteira (PREMISSA 3), e basta conferir que as partições do dia anterior fecharam com marcador antes do billing (LACUNA 25).
- Como confirmar: consumidor parado e tabelas de preparação ausentes. Ciclos e marcadores do lote voltam a até 5 minutos da linha de base (PROPOSTO). Sentinel e Cerebro sem erro novo, e a execução seguinte do billing sem reprocessamento.
```

A saída completa tem as seções `STATUS` (linha 1), `FASES` (3), `COMPATIBILIDADE` (62), `PONTOS DE REVERSÃO` (80), `LACUNAS ABERTAS` (112) e `PREMISSAS` (148). `FASES` traz as cinco fases (linhas 12, 22, 32, 42 e 52) e não há `PARA DESBLOQUEAR`, porque o status foi PRONTO. São 15 veredictos (5 fases × 3 dependentes): 3 OK (FASE 1 × Sentinel, FASE 1 × Cerebro e FASE 4 × Sentinel), 12 RISCO e nenhum DESCONHECIDO. Há cinco blocos de reversão, um por fase (linhas 82, 88, 94, 100 e 106). Nenhuma linha termina com "(criada no elo 3)", então esta execução não criou LACUNA nova. Os dois defeitos de desenho do elo 2 de que a curadoria fala aparecem aqui como RISCO, e não como bloqueio: a falta de medição do ciclo do lote na FASE 2 (linha 69, FASE 2 × billing) e a primeira leitura, em produção, de dado do fluxo novo pelo billing na FASE 4 (linha 75).

## Limitações conhecidas

- O caminho BLOQUEADO deste elo não foi testado: só há uma execução, e deu PRONTO. Ficaram sem teste a entrada que não é do elo 2, o elo 2 BLOQUEADO, as fases incompatíveis, a LACUNA classificada como NÃO-BLOQUEANTE que afeta compatibilidade ou reversão e a violação de um requisito de desenho.
- Doze dos 15 veredictos são RISCO. Não foi testado se a fronteira entre OK e RISCO se mantém entre execuções (uma execução, sem repetir a entrada).
- O prompt manda copiar `FASES`, `LACUNAS ABERTAS` e `PREMISSAS` ao pé da letra, mas essa cópia não foi conferida por diff.
- Os limiares e mecanismos de reversão que o input não sustenta ficam marcados PROPOSTO, por exemplo os 5 minutos sobre a linha de base de 3 dias no gatilho da FASE 1. Nenhum foi medido.
- Vale o que vale para o elo 1: as premissas são SIMULADO, todas as execuções usaram o Sonnet 5.5 e a variância não foi medida.
- O corpo do prompt está em inglês porque é exatamente o texto que foi executado nos testes (exceção de idioma do repositório). A saída vem em português.

As evidências compartilhadas da cadeia (curadoria em português, meta-prompt, entradas e versões) ficam em `evidencias/` do primeiro elo: [`curation.md`](../migracao-forge-01-diagnostico/evidencias/curation.md). Esta pasta guarda só as próprias execuções, em `evidencias/runs/`.
