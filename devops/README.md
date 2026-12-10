# DevOps

Prompts voltados a **infraestrutura, automação e operação** de sistemas: pipelines de CI/CD, containers, orquestração, provisionamento, observabilidade, confiabilidade, segurança operacional e plataformas de dados e mensageria.

## Escopo

Entram aqui prompts relacionados a:

- Pipelines de CI/CD (GitHub Actions, GitLab CI, Jenkins etc.).
- Containers e orquestração (Docker, Kubernetes, Helm).
- Infraestrutura como código (Terraform, Pulumi, Ansible).
- Provedores de nuvem (AWS, GCP, Azure) e seus recursos.
- Observabilidade (logs, métricas, tracing, alertas, dashboards).
- Confiabilidade, SRE, postmortems e análise de incidentes.
- Segurança operacional (hardening, secrets, políticas de acesso).
- Arquitetura e migração de plataformas de dados e mensageria (filas, backpressure, pipelines em lote ou em tempo real).

## Fora de escopo

- Escrita de código de aplicação → usar `desenvolvimento/`.
- Conteúdo educacional sobre DevOps (aulas, artigos, vídeos) → usar `criacao-conteudo/`.

## Prompts

- [triagem-de-pods](./triagem-de-pods/) — Recebe um snapshot do cluster (get, describe e logs) e devolve a triagem dos pods problemáticos com causa provável, confiança e próxima ação.
- [nota-de-triagem](./nota-de-triagem/) — Transforma um alerta bruto de monitoramento em uma nota de triagem de cinco linhas com impacto, hipótese, ação imediata e escalonamento.
- [causa-raiz](./causa-raiz/) — Analisa um pacote de artefatos com configuração, métricas e logs e propõe a causa-raiz mais defensável, com linha do tempo, hipóteses concorrentes e ações proporcionais.
- [estrategia-de-backpressure](./estrategia-de-backpressure/) — Recebe o estado de um sistema de filas ou eventos e suas restrições, compara estratégias de backpressure numa matriz de decisão e recomenda uma, com confiança e riscos.
- [migracao-forge-01-diagnostico](./migracao-forge-01-diagnostico/) — Descreve o estado de um pipeline em lote e o consumo de cada dependente, separando fatos, inferências, lacunas e premissas, e devolve PRONTO ou BLOQUEADO.
- [migracao-forge-02-fases](./migracao-forge-02-fases/) — Projeta fases incrementais e reversíveis de migração a partir do diagnóstico do elo 1, com a ordem definida pelas restrições dos dependentes, e devolve PRONTO ou BLOQUEADO.
- [migracao-forge-03-verificacao-e-reversao](./migracao-forge-03-verificacao-e-reversao/) — Verifica a compatibilidade de cada fase com cada dependente e define os pontos de reversão de cada fase, sem alterar as fases, e devolve PRONTO ou BLOQUEADO.
- [migracao-forge-04-plano-executavel](./migracao-forge-04-plano-executavel/) — Consolida as fases verificadas em um plano executável e reversível, com checklist go/no-go e reversão por fase, mais condições, lacunas a fechar e riscos residuais, e devolve PRONTO ou BLOQUEADO.
- [geracao-de-networkpolicy](./geracao-de-networkpolicy/) — Transforma um manifesto NetworkPolicy permissivo em objetos restritivos que aplicam as regras de segurança e o mapa de serviços.
- [verificacao-de-networkpolicy](./verificacao-de-networkpolicy/) — Audita uma NetworkPolicy contra as regras e o mapa de serviços com perguntas de verificação independentes e corrige apenas as falhas comprovadas.
