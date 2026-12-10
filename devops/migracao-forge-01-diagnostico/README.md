---
nome: Diagnóstico da migração do Forge (elo 1 de 4)
descricao: Descreve o estado de um pipeline em lote e o consumo de cada dependente, separando fatos, inferências, lacunas e premissas, e devolve PRONTO ou BLOQUEADO
versao: 1.0.0
tags: [migração, pipeline, diagnóstico, cadeia-de-prompts, dados]
inputs:
  - nome: forge_scenario
    descricao: Texto do cenário, com o pipeline atual, os dependentes a jusante e os requisitos da migração
  - nome: premises
    descricao: Premissas declaradas por quem usa o prompt, uma por linha, ou a palavra NENHUMA quando não houver
---

# Diagnóstico da migração do Forge (elo 1 de 4)

## Objetivo

Primeiro elo da cadeia de migração do Forge, um pipeline que roda em lote a cada hora. A partir do texto de um cenário e das premissas declaradas por quem usa o prompt, ele descreve o estado atual e o consumo de cada dependente a jusante, separando FATOS, INFERÊNCIAS, LACUNAS e PREMISSAS, e devolve `STATUS: PRONTO` ou `STATUS: BLOQUEADO`. Não propõe fases nem tamanho de bloco: isso fica para os elos seguintes.

Posição na cadeia: elo 1 de 4. Recebe `{{forge_scenario}}` e `{{premises}}` de quem usa o prompt e não depende de saída de elo anterior. A saída completa entra no placeholder `{{diagnosis}}` do elo 2 (pasta `migracao-forge-02-fases`). A saída vem em português, com rótulos fixos, e traz a seção `PARA DESBLOQUEAR` só quando o status é BLOQUEADO.

## Quando usar

- Antes de planejar a migração de um pipeline em lote para consumo contínuo, quando é preciso separar o que o cenário afirma do que ainda está em aberto.
- Quando o cenário lista dependentes a jusante e é preciso saber o que cada um consome e tolera, antes de propor qualquer fase.
- Como porta de entrada da cadeia. Com BLOQUEADO, o elo 2 repassa o bloqueio sem inventar fase (execução 13 da curadoria), então o caminho útil é responder ao que o diagnóstico pede, ampliar `premises` e rodar de novo.

## Exemplo de uso

Execução real (EXECUTADO DE VERDADE) deste prompt, com o Sonnet 5.5, a execução 9 da tabela de `evidencias/curation.md`. As premissas foram escritas pelo autor para o exercício (SIMULADO): nada aqui descreve um Forge real. As entradas abaixo são os arquivos completos de `evidencias/inputs/`.

Entrada `forge_scenario` (`evidencias/inputs/forge_scenario.txt`, 12 linhas):

```text
Forge hoje:
- ingestão: um job em cron acorda a cada 60min (o "forge-batch-ingest")
- transformação: 14 etapas de processamento encadeadas (em Spark), ~40min no total
- destino: grava em tabelas no data warehouse, particionadas por hora
- ponto frágil: se um lote falha, o próximo acumula o dobro de volume
- quem depende do Forge: Sentinel (lê as tabelas agregadas), Cerebro (indexa
  os eventos transformados) e os relatórios de billing da Pepper (rodam de madrugada)

O que a migração precisa garantir:
- consumir do Relay continuamente, processando em pequenos blocos no lugar do lote de 1h
- manter quem depende do Forge funcionando durante a transição
- nada de virada única (big-bang): a migração tem que ir em passos e poder voltar atrás
```

Entrada `premises` (`evidencias/inputs/premises-run5.txt`, 24 linhas; a linha 24 não traz o prefixo "Assumo que"):

```text
- Assumo que o forge-batch-ingest lê hoje os eventos acumulados do próprio Relay, e que essa fonte pode ser lida ao mesmo tempo pelo lote e por um consumidor contínuo, sem interferência entre os dois.
- Assumo que no Relay a ordem vale só dentro de uma mesma partição, que a entrega é ao-menos-uma-vez (pode haver duplicatas) e que é possível reler eventos já consumidos dentro da retenção.
- Assumo que o Forge sobrescreve a partição horária inteira a cada lote e que a partição só vale como fechada quando o lote termina.
- Assumo que a maioria das 14 etapas opera por registro, e que apenas as etapas finais (agregação e deduplicação) precisam da hora completa.
- Assumo que o Sentinel consulta as tabelas agregadas por SQL, em polling a cada poucos minutos, e que assume partição horária fechada antes de considerar o dado final.
- Assumo que o Sentinel tolera, nas tabelas agregadas, a defasagem que o lote atual já impõe, de até 2 horas entre o evento e sua aparição.
- Assumo que o Sentinel aceita agregados provisórios que são corrigidos depois, mas não tolera mudança de formato nem de granularidade das tabelas.
- Assumo que o Cerebro lê os eventos transformados nas tabelas do warehouse, a cada hora, logo após o fechamento do lote, e que espera lote fechado.
- Assumo que o Cerebro tolera até 2 horas entre o evento e a indexação, que é o que o lote atual já entrega.
- Assumo que a indexação do Cerebro é idempotente por identificador do evento (reindexar o mesmo evento não corrompe o índice) e que tolera eventos fora de ordem.
- Assumo que os relatórios de billing da Pepper leem as 24 partições horárias fechadas do dia anterior, pela mesma interface SQL, e assumem partições completas e imutáveis.
- Assumo que não há sobreposição entre o lote e o billing, porque os relatórios rodam só depois de o lote ter fechado todas as partições do dia anterior.
- Assumo que os relatórios de billing não toleram duplicados nem partição que muda depois de lida, e que qualquer mudança em partição já lida exige reprocessar o relatório.
- Assumo que o Relay retém os eventos por 4 horas.
- Assumo que o lote grava um marcador de sucesso na partição ao terminá-la, e que Sentinel, Cerebro e billing só leem partições que já têm esse marcador.
- Assumo que a partição horária é definida pela hora do evento (event time), e não pela hora de ingestão.
- Assumo que evento tardio é incorporado no lote seguinte, que reescreve a partição daquela hora até o fechamento do dia, e que a deduplicação é feita dentro da partição.
- Assumo que o Sentinel lê as tabelas agregadas, e que o Cerebro e os relatórios de billing leem as tabelas de eventos transformados, distintas das agregadas e compartilhadas entre os dois.
- Assumo que o Cerebro delimita o que já indexou por partição e relê as partições das últimas 5 horas a cada execução, o que é seguro porque a indexação é idempotente.
- Assumo que o Cerebro e os relatórios de billing também não toleram mudança de esquema, de colunas nem de granularidade das tabelas que leem.
- Assumo que, ao reescrever uma partição que já tinha marcador de sucesso, o lote remove o marcador antes de começar a sobrescrita e só o regrava ao terminar, e que os leitores ignoram partições sem marcador.
- Assumo que nenhum evento chega com atraso maior que 2 horas depois do fim da sua hora de evento, e que o fechamento do dia só ocorre depois desse limite, de modo que não existe evento tardio após o fechamento do dia.
- Assumo que reescritas de partição só ocorrem até 4 horas depois do fim da hora do evento (2h de atraso máximo, até 60min de espera pelo cron e ~40min de processamento), portanto sempre dentro da janela de 5 horas que o Cerebro relê, e que não existem reescritas em partições mais antigas que isso.
- Ao reescrever uma partição, o lote parte do conteúdo já gravado nela no warehouse e incorpora os eventos tardios lidos do Relay, sem reler do Relay a hora inteira.
```

Saída real (`evidencias/runs/v4-elo1-run5-output.txt`: 124 quebras de linha pelo `wc -l`, 125 linhas de texto, porque o arquivo não termina em quebra de linha). Trecho 1, o `STATUS` e as primeiras lacunas (linhas 1 e 27 a 31):

```text
STATUS: PRONTO
LACUNAS:
- LACUNA 1 (BLOQUEANTE): o cenário não diz de onde o forge-batch-ingest lê os eventos hoje, nem se o Relay pode ser lido ao mesmo tempo pelo lote e por um consumidor contínuo sem interferência. Decisão que depende dela: se o fluxo contínuo pode rodar em paralelo ao lote e se é possível voltar ao lote (requisitos de desenho 2 e 3). Coberta por: PREMISSA 1.
- LACUNA 2 (BLOQUEANTE): o cenário não descreve ordenação, garantia de entrega nem possibilidade de reler eventos do Relay. Decisão que depende dela: como tratar duplicados e reordenação no fluxo contínuo e se um passo pode ser refeito ao voltar atrás. Coberta por: PREMISSA 2.
- LACUNA 3 (BLOQUEANTE): o cenário não informa a retenção do Relay. Decisão que depende dela: até quando um lote atrasado ou falho, ou uma reversão, consegue reler eventos. Coberta por: PREMISSA 14.
- LACUNA 4 (BLOQUEANTE): o cenário diz só "partições por hora"; não diz como o Forge escreve a partição nem quando ela vale como fechada. Decisão que depende dela: como blocos pequenos coexistem com partições que os dependentes assumem fechadas. Coberta por: PREMISSA 3.
```

Trecho 2, o bloco do Cerebro em `CONSUMO DOS DEPENDENTES` (linhas 101 a 112):

```text
Dependente: Cerebro
- FATO 6: indexa os eventos transformados.
- LACUNA 11: quais tabelas lê (eventos transformados, compartilhadas com o billing) não vem do cenário; é resposta apenas assumida.
- LACUNA 14: lê as tabelas do warehouse a cada hora, após o fechamento, e espera lote fechado; resposta apenas assumida.
- LACUNA 23: o frescor tolerado é apenas assumido.
- LACUNA 15: a tolerância a duplicados e a eventos fora de ordem, por idempotência, é apenas assumida.
- LACUNA 16: relê as partições das últimas 5h a cada execução; resposta apenas assumida.
- INFERÊNCIA 5: com lotes falhos, uma reescrita pode cair fora da janela de 5h de releitura.
- LACUNA 33: a idade máxima de reescrita com falhas consecutivas é desconhecida.
- INFERÊNCIA 6: não enxerga uma partição enquanto ela é reescrita.
- LACUNA 17: quebra se esquema, colunas ou granularidade mudarem; resposta apenas assumida.
- INFERÊNCIA 10: compartilha as tabelas de eventos com o billing, então uma mudança nelas atinge os dois.
```

O diagnóstico completo tem seis seções (`STATUS`, `FATOS`, `INFERÊNCIAS`, `LACUNAS`, `PREMISSAS` e `CONSUMO DOS DEPENDENTES`), nas linhas 1, 3, 15, 27, 62 e 88. Nesta execução o status foi PRONTO, com 33 lacunas: 21 BLOQUEANTE, todas cobertas por premissas, e 12 NÃO-BLOQUEANTE (contagem por leitura).

## Limitações conhecidas

- A classificação BLOQUEANTE ou NÃO-BLOQUEANTE é a parte frágil. A V2 bloqueou tudo e a V3 não bloqueou nada. A V4, a versão deste prompt, passou nos dois testes, mas em uma única execução cada.
- Cada rodada de premissas trouxe novas lacunas de segunda ordem, como capacidades do warehouse e a referência de retenção.
- Depois deste elo, as referências numeradas a FATO e INFERÊNCIA ficam sem definição, porque os elos seguintes só carregam PREMISSAS e LACUNAS.
- Todas as premissas dos testes foram escritas pelo autor (SIMULADO) e todas as execuções usaram o Sonnet 5.5, sem repetir a mesma entrada nem comparar com outro modelo. A variância não foi medida.
- O corpo do prompt está em inglês porque é exatamente o texto que foi executado nos testes (exceção de idioma do repositório). A saída vem em português.

As evidências da cadeia (curadoria em português, meta-prompt, entradas, versões V1 a V3 e as execuções deste elo) estão em [`evidencias/`](./evidencias/). Comece por [`evidencias/curation.md`](./evidencias/curation.md).
