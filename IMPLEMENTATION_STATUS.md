# Vision 2040 • registro de execução

Base `c151800`. Atualizações até H1.4 no [PR #1](https://github.com/RicardoOliver/ai-software-factory/pull/1), sem implantação em produção. O [roadmap](ROADMAP.md) identifica dependências e critérios. As [medidas](BENCHMARKS.md) incluem comandos e limites.

## Etapa A · Auditoria antes da implementação

Objetivo: separar conteúdo, software executável e promessas. Inventário de 238 arquivos, inspeção das duas pipelines, metadados, API, scripts, catálogos, documentação e saídas locais. O build e oito testes passaram. Quatro checks estruturais e 23 avaliações lexicais passaram mesmo com 50 templates genéricos. Auditoria direta em cópia limpa retornou ENOLOCK. Os testes de políticas exigiram recolocar pnpm e Yarn no PATH. Nenhum modelo foi chamado.

Criados [matriz](MATURITY_MATRIX.md) e [registro de riscos](RISK_REGISTER.md). Revisados `README.md` e `DASHBOARD.md` para retirar alegações de tempo real, qualidade de geração e prontidão sem prova. R1 foi priorizado pelo impacto direto em privilégios. A reconciliação das instruções do editor ficou para H1.3.

## Etapa B · Desenho e sequenciamento

Atualizados `ROADMAP.md` e `CHANGELOG.md`. Novos documentos na raiz, indexados em [Vision 2040](VISION_2040.md), especificam arquitetura, governança, ciclo de agentes, segurança, qualidade, custos, estudos e evidências. Decisão: começar localmente com fronteiras substituíveis. Evitar dependência de provedor e infraestrutura distribuída até medir necessidade. Estratégia, controles futuros e simulações são propostas. Sem benchmark competitivo ao vivo ou validação de tecnologia experimental.

## Etapa C · H1.1, autorização e instalação da API

Aceite e decisões: remover seed em vez de transferir a senha para uma variável. Cadastro com lista estrita e perfil comum imposto em serviço. Conferir JWT contra identidade corrente, usar UUID para impedir reutilização de ID após reinício. Repositório injetável para preservar o teste de permissão legítima sem conceder acesso por HTTP. Chave obrigatória. Atualizar clientes para omitir `role`, descartar sessões antigas e tratar IDs como opacos.

- Em `backend-api/src/`, alterados `app.ts`, `config/env.ts`, `middleware/auth.middleware.ts`, `repositories/user.repository.ts`, `routes/auth.routes.ts`, `routes/users.routes.ts` e `services/auth.service.ts`. Ajustado também o import público do limitador de requisições.
- Atualizados `backend-api/tests/auth.routes.spec.ts` e `auth.service.spec.ts`, README e exemplo de ambiente do backend. Criado `backend-api/package-lock.json`, alterados `.gitignore` e `.github/workflows/governance-quality.yml` para execução de build e testes em job separado com leitura do conteúdo.
- Resultado local: instalação limpa, compilação, 13/13 testes, saúde, contrato e UI Swagger verificados. Autorização passa de 50 para 70 e instalação de 0 para 70 na escala local. Política de dependências de main passou com três entradas moderadas. Não houve confirmação do job remoto.
- Revisão técnica local: percorrido o fluxo rota → serviço → conta → middleware, conferidos casos de recusa e permissão. Sem validação independente, persistência, provisionamento administrativo em runtime ou recuperação operacional. A aplicação permanece exemplo local.

## Etapa D · H1.2, confiabilidade da auditoria

Objetivo: impedir aprovação sem relatório válido e verificar a cadeia do Swagger. A base convertia respostas inválidas em zero e misturava fixtures com serviços. O contrato novo recusa saídas desconhecidas e bloqueia falha de execução em qualquer modo. Severidade e falha da ferramenta permanecem distinguíveis. A política de PR usa a branch de destino.

- Em `tools/governance/`, criados `audit-contract.mjs`, `tests-audit-contract.mjs` e `fixtures/audit-policy.mjs`. Atualizados runner de auditoria, baseline de domínios, snapshot, verificação de capacidade, testes de política, sincronização, comentário de PR, relatório JSON e instruções. Ambos os workflows executam contratos locais e auditoria real. O job backend verifica também dependências de desenvolvimento.
- Em `backend-api/`, alterados manifesto, lock, rotas, módulo Swagger e README. A especificação anteriormente gerada virou `src/docs/openapi.json`, com regressões em `tests/openapi.spec.ts`. Atualizar JSON e rotas juntos.
- Evidência: [benchmarks](BENCHMARKS.md). Em uma repetição o Yarn não forneceu resumo completo durante um teste de política. O novo controle bloqueou a execução. Para evitar consultas repetidas, testes de política usam entradas sintéticas em relatórios temporários. A execução real independente permaneceu obrigatória no workflow e passou localmente.
- Maturidade local da auditoria de dependências de 50 para 70. Registro de riscos R3, R4 e R11 atualizado. Validação em Linux com Node 24. Contratos de auditoria e resolução de política passaram também no Node 20.20.2 local. A execução remota segue pendente.

## Etapa E · H1.3, catálogo de agentes

Objetivo: substituir os 50 templates ativos sem perder referências e fazer a governança rejeitar perfis incompletos. A análise inicial confirmou que só o nome variava entre os 50 arquivos. Os 23 documentos em `agents/` passaram a definir contrato, roteiro, identidade, objetivo e responsabilidades. As ferramentas ficam em uma lista separada do texto de cada perfil. Foram preservados 50 originais em `archive/copilot-v1/` e criado o [mapa de migração](AGENT_MIGRATION.md).

- Novos em `tools/governance/`: `agent-catalog.mjs`, `catalog.mjs`, `config/agent-migration.json` e `tests-agent-catalog.mjs`. Os arquivos em `.github/agents/` e `.github/prompts/` são gerados em pares. O projeto usa o campo `agent` para selecionar o agente no prompt.
- Revisados inventário, paridade, frontmatter, links, casos lexicais, runner, workflows de qualidade e histórico, instruções Copilot e guias de uso. Falta de testes lexicais ou perfil desconhecido agora produz erro. Não houve redução dos limiares.
- [Medição local](BENCHMARKS.md): 38 testes do catálogo em duas versões de Node, 23 casos lexicais e 50 nomes antigos resolvidos. Diferenças em ferramentas e arquivos ausentes foram rejeitadas em cópia isolada. O alias de backend produziu o mesmo pedido que o nome atual. Os testes da aplicação foram executados separadamente.
- Maturidade dos agentes personalizados de 0 para 50. R5 parcialmente mitigado. Os arquivos do editor foram verificados localmente. O ambiente não inclui VS Code ou Copilot, portanto não há evidência de descoberta no editor, resposta de modelo, isolamento de ferramentas ou execução do workflow remoto.

## Etapa F · H1.4, coordenador local

Os fluxos anteriores descreviam papéis e o catálogo preparava solicitações. Faltava executar uma missão verificável com controle de prazo, autorização e retomada. O aceite escolhido foi processar os prompts selecionados, impedir concessão inválida, interromper trabalho ativo e recuperar os resultados confirmados depois da morte do processo.

- Criados `tools/mission/cli.mjs`, `plan.mjs`, `coordinator.mjs`, `journal.mjs`, `worker.mjs` e `tests.mjs`. A pontuação foi extraída para `tools/governance/score.mjs`. Ajustados `agent-catalog.mjs`, `eval-prompts.mjs`, os dois workflows de governança e `.gitignore`. [Guia de uso](USAGE.md#missão-local).
- Escolhi uma sequência de avaliações determinísticas com um Worker por tentativa e eventos locais por missão. O plano fixa a política, o avaliador, os perfis e os critérios de aceite. O nome de um perfil seleciona o prompt a avaliar. Suas ferramentas ficam fora do executor.
- A revisão cobriu a disputa entre cancelamento e resultado, o prazo no instante do registro, a troca do avaliador, a reserva antes da execução e a reutilização de aprovação antiga. [Evidências](BENCHMARKS.md) de 19 testes do coordenador, 38 do catálogo e 22 da auditoria em duas versões do Node. A missão completa aprovou 23 perfis em 23 tentativas.
- Orquestração passou de 10 para 50 na escala de maturidade. R6 e R8 têm contenção parcial no caso local. O diário depende do host e de acesso confiável. A verificação compartilha o algoritmo do executor. Continuam pendentes o isolamento e o verificador independente de H1.5.

## Verificação remota do PR

Na [primeira execução](https://github.com/RicardoOliver/ai-software-factory/actions/runs/52204254342), o backend e os testes de catálogo, missão, auditoria e governança passaram. A publicação do comentário foi recusada pelo GitHub. O workflow agora inclui o relatório no resumo do job e sinaliza a recusa de acesso da integração como aviso. Os testes continuam obrigatórios para o sucesso do job. As permissões permanecem inalteradas. Consulte o PR para verificar a execução da revisão atual.

## Pendências e próxima entrega

A consulta de leitura ao GitHub retornou `protected=false` para a main e nenhuma regra exigindo checks. O endpoint administrativo de proteção retornou 403. A configuração remota não foi alterada. H1.2 depende de autorização administrativa para exigir os checks. Para fechar H1.3, reproduzir a tarefa no Copilot. H1.4 teve os testes executados localmente e no GitHub. A próxima implementação prevista é H1.5, persistência isolada e verificação independente. Não implantar em produção enquanto os riscos estiverem abertos.
