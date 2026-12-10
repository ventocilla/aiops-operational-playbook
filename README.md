# Playbook de IA Operacional (Aegis)

Este repositório é o **Playbook de IA Operacional** da Aegis, empresa fictícia do capstone da pós-graduação: uma biblioteca de prompts parametrizáveis, versionados e tratados como código. Os prompts ficam em [`devops/`](./devops/), e cada pasta de prompt traz o `prompt.md`, o `README.md` e uma pasta `evidencias/` com as entradas, as execuções e a curadoria. Os corpos dos prompts estão em inglês, como foram validados; o motivo está registrado em cada `README.md`.

Coleção de prompts em Markdown organizados por categoria/área de domínio. Cada prompt vive em sua própria pasta, contendo o arquivo `prompt.md` (texto puro, pronto para copiar e colar) e um `README.md` com metadados, variáveis e exemplos de uso.

Este repositório faz parte do material dos projetos da pós-graduação em AIOps e Inteligência Artificial com Engenharia Cloud: [pos.veronez.io/pos-aiops](https://pos.veronez.io/pos-aiops/).

Convenções de estrutura, nomenclatura e manutenção estão em [`CLAUDE.md`](./CLAUDE.md).

## Como usar

1. Navegar até a categoria de interesse.
2. Abrir o `README.md` do prompt para entender objetivo, variáveis esperadas e limitações.
3. Copiar o conteúdo do `prompt.md` e substituir os placeholders `{{nome_variavel}}` pelos valores desejados.

## Adicionando um prompt

Use o slash command [`/catalogar`](./.claude/commands/catalogar.md) passando o texto do prompt como argumento. Ele analisa, propõe organização (categoria, slug, frontmatter) e, após sua aprovação, escreve os arquivos e atualiza os índices — sem commitar. Convenções completas em [`CLAUDE.md`](./CLAUDE.md).

## Categorias

### [Desenvolvimento](./desenvolvimento/)

Escrita, revisão e refatoração de código, design de APIs e arquitetura, debugging, testes e documentação técnica.

_Nenhum prompt cadastrado ainda._

### [DevOps](./devops/)

Pipelines de CI/CD, containers, orquestração, infraestrutura como código, observabilidade, SRE e segurança operacional.

- [triagem-de-pods](./devops/triagem-de-pods/) — Recebe um snapshot do cluster (get, describe e logs) e devolve a triagem dos pods problemáticos com causa provável, confiança e próxima ação.
- [nota-de-triagem](./devops/nota-de-triagem/) — Transforma um alerta bruto de monitoramento em uma nota de triagem de cinco linhas com impacto, hipótese, ação imediata e escalonamento.
- [causa-raiz](./devops/causa-raiz/) — Analisa um pacote de artefatos com configuração, métricas e logs e propõe a causa-raiz mais defensável, com linha do tempo, hipóteses concorrentes e ações proporcionais.
- [estrategia-de-backpressure](./devops/estrategia-de-backpressure/) — Recebe o estado de um sistema de filas ou eventos e suas restrições, compara estratégias de backpressure numa matriz de decisão e recomenda uma, com confiança e riscos.
- [migracao-forge-01-diagnostico](./devops/migracao-forge-01-diagnostico/) — Descreve o estado de um pipeline em lote e o consumo de cada dependente, separando fatos, inferências, lacunas e premissas, e devolve PRONTO ou BLOQUEADO.
- [migracao-forge-02-fases](./devops/migracao-forge-02-fases/) — Projeta fases incrementais e reversíveis de migração a partir do diagnóstico do elo 1, com a ordem definida pelas restrições dos dependentes, e devolve PRONTO ou BLOQUEADO.
- [migracao-forge-03-verificacao-e-reversao](./devops/migracao-forge-03-verificacao-e-reversao/) — Verifica a compatibilidade de cada fase com cada dependente e define os pontos de reversão de cada fase, sem alterar as fases, e devolve PRONTO ou BLOQUEADO.
- [migracao-forge-04-plano-executavel](./devops/migracao-forge-04-plano-executavel/) — Consolida as fases verificadas em um plano executável e reversível, com checklist go/no-go e reversão por fase, mais condições, lacunas a fechar e riscos residuais, e devolve PRONTO ou BLOQUEADO.
- [geracao-de-networkpolicy](./devops/geracao-de-networkpolicy/) — Transforma um manifesto NetworkPolicy permissivo em objetos restritivos que aplicam as regras de segurança e o mapa de serviços.
- [verificacao-de-networkpolicy](./devops/verificacao-de-networkpolicy/) — Audita uma NetworkPolicy contra as regras e o mapa de serviços com perguntas de verificação independentes e corrige apenas as falhas comprovadas.

### [Produtividade](./produtividade/)

Organização pessoal, gestão de tempo e tarefas, rotina, hábitos, foco e decisões sobre fluxo de trabalho individual.

_Nenhum prompt cadastrado ainda._

### [Finanças](./financas/)

Orçamento, investimentos, planejamento financeiro, impostos e apoio a decisões financeiras.

_Nenhum prompt cadastrado ainda._

### [Criação de Conteúdo](./criacao-conteudo/)

Roteiros, artigos, posts para redes sociais, material didático e copy de divulgação.

_Nenhum prompt cadastrado ainda._

<!--
Ao adicionar um prompt, substituir "Nenhum prompt cadastrado ainda" pela lista:

- [nome-do-prompt](./<slug-da-categoria>/<slug-do-prompt>/) — o que o prompt faz, em uma linha.
-->

## Contribuindo

Antes de adicionar ou alterar um prompt, revisar [`CLAUDE.md`](./CLAUDE.md) — a seção **Manutenção da documentação** lista todos os arquivos que precisam ser atualizados junto com a mudança (este índice incluso).
