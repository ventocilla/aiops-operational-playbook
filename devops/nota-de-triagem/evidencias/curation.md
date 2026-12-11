# CP02 · Curadoria (status: encerrado)

## Decisão de método

- Zero-shot, com o formato ensinado por descrição precisa, escolha do aluno.
- Os 3 exemplos oficiais de nota são referência de formato, não entrada. NÃO foram colocados no meta-prompt nem no prompt final.
- Troca aceita: sem exemplos, estilo e tamanho podem se afastar do padrão da equipe. As 3 execuções reais mostraram o formato correto em 3 de 3.
- Parâmetro único `{{raw_alert}}`, delimitado e declarado como dado não confiável.

## Modelos

- V1 gerado com GPT-6 (esforço Média) via meta-prompt, em chat novo.
- Executado com GPT-5.6 Sol (esforço Médio), um chat novo por alerta.
- Tamanho e preço dos modelos não foram verificados por mim; a justificativa de custo e latência se limita ao que está confirmado na UI do provedor ou na página de preços.
- Latência, custo e tokens NÃO foram medidos (execução em chat). Os números reais vêm no CP08.
- Os dados são fictícios. Em produção, nomes de tenant (ex.: stark-industries, wakanda-systems) seriam sanitizados antes do envio a um provedor externo.
- Nota do CP07: o texto do meta-prompt não estava salvo quando o V1 foi gerado e foi refeito depois (registro no estado do projeto). O arquivo `meta-prompt-reconstruido.md` é essa reconstrução e não prova, byte a byte, o que gerou o V1.

## Resultados (execuções reais do V1)

- Alerta 1 (Sentinel): cinco rótulos, handle @sentinel, números preservados (60/60, 2k/min, 88%, 4x), ação somente de leitura.
- Alerta 2 (Relay): mesmas verificações passam; hipótese ligada ao deploy das 02:55; nenhum rollback sugerido.
- Alerta 3 (Forge): mesmas verificações passam; hipótese tautológica.

## Fraquezas encontradas no V1 (utilidade, não correção)

1. ESCALAR PARA sem prazo numérico em nenhuma execução, porque o prompt proíbe inventar durações e nenhum alerta traz uma. O padrão da equipe usa horários explícitos (ex.: "em 10min").
2. Handle derivado do nome do sistema (@sentinel, @relay, @forge), não de uma equipe (@relay-core). Determinístico e honesto, mas diferente do padrão.
3. Hipóteses nos alertas 1 e 3 repetem o alerta em vez de acrescentar uma causa.
4. Ações conservadoras (sem rollback para o deploy do alerta 2), ao contrário dos exemplos da equipe.
5. Cosmético: ponto final inconsistente em ALERTA; linhas longas no alerta 1.

## V2 (não criado)

O alvo natural seria o ESCALAR PARA (permitir um prazo padrão, fornecido como parâmetro ou fixado por política). Não existe texto de V2 nem execução; possível trabalho futuro.

## Notas para os próximos checkpoints

- CP08 (nota-de-triagem): asserções nos cinco rótulos, regex `ESCALAR PARA:.*@\w+`, no máximo 8 linhas. A saída do V1 as satisfaz nas 3 execuções reais; latência e custo medidos no CP08 (ver a seção CP08 no fim deste arquivo).
- CP07: o V1 entra como versao 1.0.0.
- Idioma da saída: português por desenho (rótulos exigidos pelo desafio).

## CP08 · Testes determinísticos (promptfoo)

Status: executado de verdade (promptfoo 0.127.0, via `npx`). Resultados completos por chamada em `promptfoo-resultados.md`. O prompt V1 não foi alterado.

### Config
- `promptfooconfig.yaml`, 3 casos (alerta1 a alerta3, em `inputs/`), 6 chamadas por rodada.
- Provedores: `openai:gpt-4.1-mini` e `google:gemini-3.5-flash-lite` (nível leve, dois fornecedores).
- Asserts por chamada: os cinco rótulos (`ALERTA:`, `IMPACTO:`, `HIPÓTESE INICIAL:`, `AÇÃO IMEDIATA:`, `ESCALAR PARA:`); regex `ESCALAR PARA:.*@\w+`; no máximo 8 linhas; latência <= 5000 ms; custo <= US$ 0,01.

### Resultados (config oficial, rodadas 4 a 6, 18 chamadas)
- Formato e custo: passaram em 18 de 18 chamadas. Custo máximo por chamada: US$ 0,000933 (estimativa do promptfoo).
- gpt-4.1-mini: 9 de 9 passaram, latências de 1,6 a 2,7 s.
- gemini-3.5-flash-lite: 4 de 9 passaram. As 5 falhas foram todas de latência (5,7 a 8,0 s); as chamadas boas ficaram entre 0,9 e 4,4 s.
- Histórico do gpt-4.1-mini em todas as rodadas (inclusive as de seleção): 24 de 24, pior latência 4630 ms (margem de 370 ms).

### Ajustes nos testes (o prompt não mudou)
- `render-prompt.js`: o promptfoo não remove o frontmatter do `prompt.md` (visto com o provedor `echo`, que devolve o prompt renderizado sem chamar API). O helper remove o frontmatter e preenche `{{raw_alert}}`; o resultado foi comparado byte a byte com o texto esperado (6902 caracteres, iguais).
- Provedor Google: `gemini-3.1-flash-lite` reprovou por latência (9 a 82 s) e deu 2 erros HTTP 503 ("high demand"); `gemini-2.5-flash-lite` devolveu HTTP 404 (indisponível para contas novas). Troquei para `gemini-3.5-flash-lite` depois que 6 de 6 chamadas passaram numa rodada de comparação. Foi uma decisão prematura: nas 9 chamadas oficiais seguintes, 5 reprovaram por latência (acumulado do 3.5: 10 de 15).
- O limite de 5 s não foi alterado para fazer o teste passar.

### Trade-off de modelo
Com saída curta (~110 tokens) o gpt-4.1-mini é estável e o Gemini lite oscila: reprova cerca de 1 em 3 chamadas por latência, sem relação com o tamanho da saída; a causa não foi identificada. A escolha do modelo para o CI fica para o CP10. Nos outros dois prompts (saídas mais longas) o quadro muda; ver as curadorias deles.

### Descobertas que valem para os 3 configs
- Frontmatter: o promptfoo não o remove (ver acima). Cada pasta tem seu `render-prompt.js`.
- Cache: todas as execuções reais registraram 0 respostas de cache (campo `cached` do JSON conferido), então latência e custo medidos são reais.
- Custo: é a estimativa do promptfoo (tokens x tabela de preços dele), não a fatura. Pela documentação, um modelo sem preço conhecido gera erro no assert de custo; isso não foi testado aqui.
- Provedor `echo`: devolve o prompt renderizado sem chamar API (custo zero); serve para verificar o render, não para testar asserts (o prompt já contém os rótulos).

### Pendências e limites
- 3 rodadas por config: amostra pequena; a latência depende da carga do provedor e do ambiente do autor.
- Kimi (via NVIDIA) e Ollama local não foram testados no promptfoo. Os preços da NVIDIA não são conhecidos, e o assert de custo exigiria `inputCost`/`outputCost` informados à mão.
- Os asserts verificam formato, não qualidade semântica (isso é o juiz do CP09).
