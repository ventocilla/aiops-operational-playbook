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

- CP08 (nota-de-triagem): asserções nos cinco rótulos, regex `ESCALAR PARA:.*@\w+`, no máximo 8 linhas. A saída do V1 as satisfaz nas 3 execuções reais; latência e custo ainda por medir.
- CP07: o V1 entra como versao 1.0.0.
- Idioma da saída: português por desenho (rótulos exigidos pelo desafio).
