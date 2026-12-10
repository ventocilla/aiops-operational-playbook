# CP03 · Curadoria (causa-raiz da degradação do SERVICE_X)

Rótulos: EXECUTADO DE VERDADE = rodou, saída salva em disco. Nada neste arquivo é SIMULADO.

## Arquivos (pasta de trabalho cp03/)

- meta-prompt.md (5101 bytes): meta-prompt entregue ao gerador
- prompt-v1.md: saída do gerador, mantida sem edição (prompt entregue)
- inputs/package-raw.txt (4088 bytes): pacote cru com os nomes reais do nó, do índice e do serviço; só local, não migrado para este repositório
- inputs/package.txt: pacote de entrada sanitizado
- runs/run1-input.txt (23014 bytes): o V1 com o pacote no lugar do placeholder
- runs/run1-response.json: tentativa de API que falhou (HTTP 503), guardada como evidência na época; não está neste repositório e não foi encontrado no disco na migração (CP07)
- runs/run1-output.txt (190 linhas): saída real da execução bem-sucedida; neste repositório, convertida de CRLF para LF, com conteúdo igual

## Técnica e parâmetro

- Zero-shot R-I-S-E, com um roteiro de raciocínio de 9 etapas dentro de Steps (checagem de fontes, intenção versus realidade, linha do tempo, gatilho/mecanismo/amplificador/sintoma, hipóteses concorrentes, cadeia de causa-raiz, correlação versus causalidade, confiança, ações proporcionais).
- Por que zero-shot: raciocínio aberto, e uma nota de exemplo vazaria a resposta deste caso para um prompt reutilizável (o CP09 julga a saída).
- Parâmetro único, `{{artifact_package}}`, entre tags `<artifact_package>`. O pacote tem três cabeçalhos fixos (CONFIG, METRICS, LOG), então reutilizar significa trocar só o pacote.

## Sanitização (antes de enviar a um modelo externo)

- Três substituições, aplicadas a uma cópia (o arquivo cru fica só local): o nome real do nó vira NODE_A, o do índice vira INDEX_A e o do serviço vira SERVICE_X.
- Mantidos de propósito: timestamps, números, nomes de classes Java e nomes de métricas (o raciocínio depende deles).
- Conferências após o sed: 0 ocorrências do nome real do serviço, NODE_A em 20 linhas, INDEX_A em 5, SERVICE_X em 2, CR 0.
- O plano gratuito do Gemini pode usar os dados enviados (conferir os termos oficiais). Só o pacote sanitizado foi enviado.

## Modelos

- Gerador: ChatGPT, GPT-6, esforço "Alta" (como mostrado no seletor). Nível forte, uma chamada, e o V1 vira o prompt entregue. Fornecedor diferente do executor.
- O V1 no disco tem 527 linhas contra 493 no texto que revisei. Um diff ignorando linhas em branco e CR mostrou conteúdo idêntico; as linhas extras são em branco, provavelmente do formatador de markdown do VS Code. O V1 não foi editado.
- Executor: Gemini (rodízio após o CP02 na OpenAI; Anthropic excluída por ser paga).
  - Plano: API, gemini-3.8-flash, plano gratuito. gemini-2.5-pro e gemini-2.5-flash: "no longer available to new users". gemini-3.1-pro-preview: limite de cota 0 no plano gratuito.
  - O gemini-3.8-flash respondeu "high demand" em chamadas de teste anteriores. A chamada real com run1-input.txt devolveu HTTP 503 após 3,129 s, então nada foi gerado.
  - Execução real: app web do Gemini, modo Auto, uma execução, run1-input.txt inteiro colado, sem mensagem de acompanhamento e sem regeneração. O seletor oferecia só Auto e um "Analise mais profunda" bloqueado. O modelo exato NÃO foi identificado.
  - Tokens, latência e custo não foram medidos na execução pela UI.

## Revisão da saída real (minha leitura, não a pontuação do CP09)

- Causa-raiz: liga a tarefa de reindex [88123] (ainda rodando em 38%, 40% e 41% contra o agendamento 02:00 / ~90 min) a pressão de heap, GC, saturação da fila de escrita, circuit breaker, timeouts de busca e queda do cache hit. Faz ressalvas ("partially inferred", confiança Medium) e mantém uma carga externa de escrita como hipótese concorrente em aberto.
- Correlação versus causa: forte. Separa gatilho, mecanismo, amplificador e sintoma, trata a queda do cache hit como efeito e lista relações não comprovadas.
- Ação proporcional: fraca. Os itens dão objetivo e risco, mas quase nenhuma operação concreta (o que pausar ou limitar, como checar o status da tarefa). "O que NÃO fazer ainda" está presente.
- Honestidade epistêmica: forte, talvez com ressalvas demais.
- Forma: "Medium", "favored" e "unresolved" ficaram em inglês dentro de uma saída em pt-BR; o Resumo é uma frase longa.
- Nota do CP07: no arquivo salvo, os títulos aparecem como texto simples, sem o `##` que o prompt manda usar. Pode ter sido o modelo ou a cópia da UI; sem a resposta bruta, não dá para saber.

## Lições

- O formatador de markdown do VS Code reescreveu arquivos .md e .txt ao salvar (YAML achatado, `*` escapado, linhas em branco acrescentadas). Os arquivos de dados foram feitos no Bloco de Notas do Windows; o prompt-v1.md só foi conferido com diff.
- O acesso gratuito à API foi instável (503, cota 0, modelos retirados). A UI escondeu o nome do modelo, o que custa reprodutibilidade.
- Salvar o meta-prompt em disco antes de gerar; o disco é a fonte da verdade.

## Pendências

- Um V2 do prompt (menos ressalvas, ações concretas, rótulos em pt-BR) é uma possibilidade, NÃO feita.
- O CP09 precisa de saídas de qualidade diferente, cada uma com a geração registrada.
- Decidir a identidade do executor para os próximos checkpoints, já que a run1 não tem o nome exato do modelo.
