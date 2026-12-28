# Estratégia de qualidade

O [baseline](BENCHMARKS.md) caracteriza o sistema atual. A matriz abaixo é o fluxo alvo. Cada transição precisa de evidência da mesma revisão e critérios de aceite congelados antes da execução. Registrar falhas, testes pulados e amostras vazias separadamente. Uma falha de ferramenta deixa o gate inconclusivo e impede promoção.

| Etapa | Entrada → evidência de saída | Indicador e recuperação |
|---|---|---|
| Descoberta | Objetivo → problema validado pelo responsável | Dúvidas abertas, voltar à entrevista |
| Requisitos | Problema → regras e aceite identificados | Ambiguidades, devolver ao produto |
| Planejamento | Aceite → grafo, orçamento e riscos | Dependências sem dono, replanejar |
| Arquitetura | Restrições → ADR com alternativas e contratos | Compatibilidade, revisar decisão |
| Protótipo | Hipótese → experimento isolado | Desvio do controle, descartar protótipo |
| Desenvolvimento | Contrato → diff revisável e build | Falhas de build, descartar área de trabalho |
| Testes | Build → evidência por requisito | Cobertura e mutação, corrigir implementação |
| Segurança | Artefato → controles e SBOM verificados | Risco residual, bloquear pacote |
| Revisão | Evidências → parecer independente | Achados abertos, devolver diff |
| Integração | Revisão → merge verificado | Falha de contrato, reverter integração |
| Entrega | Build reproduzível → pacote atestado | Proveniência inválida, retirar pacote |
| Implantação | Autorização → canário validado | Erros e latência, rollback |
| Monitoramento | Serviço → SLO observado | MTTD, acionar resposta a incidente |
| Manutenção | Incidente → causa reproduzida e correção independente | MTTR, restaurar estado seguro |
| Modernização | Limite medido → alternativa comparada | Custo e desempenho, manter versão segura |
| Descontinuação | Inventário → migração, revogação e descarte aprovados | Consumidores restantes, suspender remoção |

## Testes e rastreabilidade

- H1.4 / R6, R8 e R12 → `tools/mission/tests.mjs` nos dois workflows. Cobrir recusa, prazo, interrupção real, cancelamento, retomada, orçamento, concorrência e integridade. A evidência local ainda depende do mesmo avaliador.
- H1.3 / R5 → `agents/<id>.md` → `catalog.mjs` → `tests-agent-catalog.mjs` e `eval-prompts.mjs` nos dois workflows. A prévia compara a resolução de nomes. A validação semântica no cliente é independente e continua pendente.

- H1.1 / R1 → `auth.routes.ts` e `auth.service.ts` → `auth.routes.spec.ts` e `auth.service.spec.ts` → job `backend`. Sem release registrada. Registrar defeito, digest de artefato e versão publicada quando existirem.
- No PR, executar unitários, integração, API e contrato. Proteger suíte e critérios por revisão humana independente. Comparar escopo e denominadores da cobertura com a base. Proibir remover testes, reduzir escopo ou alterar expectativas para obter aprovação. Esta proteção de branch não foi conferida.
- Antes do piloto, incluir propriedades de autorização, mutação, carga, resiliência, compatibilidade e cenários ponta a ponta. Dados sintéticos isolados por execução, com descarte e reprodutibilidade. Web, acessibilidade por teclado e leitor de tela, e mobile dependem de clientes reais.
- No piloto, monitorar canários, defeitos escapados, satisfação e regressões. Exploração assistida por IA gera hipóteses. Confirmar por ferramentas determinísticas ou revisor independente.
- Para modelos, separar conjunto de desenvolvimento e avaliação retida. Rodar tarefas equivalentes em ambiente limpo, registrar versão e variação entre tentativas. Pontuar aceites funcionais, segurança e custo. Reprovar consenso sem evidência.
