# Auditoria de maturidade • Vision 2040

Referência inicial `c151800`, 238 arquivos versionados. Inventário por caminho, leitura dos componentes executáveis, manifesto, workflows, conteúdo dos catálogos e confronto das alegações com testes locais. A matriz avalia capacidades do repositório. Serviços de terceiros, produção e instalações do editor ficaram fora do alcance. A consulta de regras da main em H1.2 foi somente leitura. Evidências numéricas em [Benchmarks](BENCHMARKS.md). A segunda coluna numérica acompanha o incremento local descrito no [registro](IMPLEMENTATION_STATUS.md).

## Escala

Pontuação ordinal por capacidade, em 0–100. 0 = inexistente ou obsoleta, 10 = apenas documentada, 20 = simulada, 30 = experimental, 40 = implementada mas não validada, 50 = implementada parcialmente, 70 = implementada e validada localmente no escopo indicado, 85 requer ainda CI independente e recuperação ensaiada, 100 exige também histórico operacional e revisão de risco. Sem média geral, pois uma boa nota de inventário não compensa falhas de autorização. Cada linha indica evidência, limite e ação. Escala de engenharia proposta, sem certificação externa.

| Capacidade | Base | Atual | Evidência, lacuna e recomendação |
|---|---:|---:|---|
| Arquitetura modular da API | 70 | 70 | `backend-api/src/app.ts` compõe rotas, serviços e repositório, build e Supertest passam. Separar armazenamento antes de escalar. |
| Perfis e prompts | 70 | 70 | 23 pares em `agents/` e `.github/prompts/`, sem exceção de paridade. Ensaiar tarefas reais antes de inferir qualidade. |
| Agentes personalizados | 0 | 50 | 23 definições, 50 nomes migrados e 38 testes do catálogo passaram localmente. Falta confirmar uma tarefa no editor. |
| Integração Copilot | 40 | 40 | Metadados e prompts presentes. Testar descoberta de comandos, ferramentas e saídas no cliente. |
| Skills, regras e checklists | 10 | 10 | Seis guias em `skills/`, seis pares Markdown/YAML. Faltam executores e resultados por tarefa. |
| Avaliação lexical | 70 | 70 | `eval-prompts.mjs` conta termos no próprio arquivo. Os dois workflows incluem os 23 casos. Ainda falta avaliação das respostas. |
| Avaliação de respostas de IA | 0 | 0 | Nenhuma chamada de inferência ou prova de autoria da API no avaliador. Criar benchmark cego. |
| Orquestração, ciclo e intenção | 10 | 50 | `tools/mission/` executa uma auditoria lexical com plano, concessão, cancelamento e retomada. 19 testes locais. Faltam verificação independente e planejamento de outras tarefas. |
| Memória de engenharia | 10 | 10 | `memory/project-memory.md` contém campos de exemplo. Exigir isolamento, correção e expiração. |
| Registro dinâmico, marketplace e gateway de modelos | 0 | 0 | Ausência de runtime e contratos implementados. Começar sem instalação de terceiros. |
| API de referência | 70 | 70 | Build, cadastro, autenticação e perfil validados. `/health` só mede resposta HTTP. Falta prontidão de recursos. |
| Autorização administrativa | 50 | 70 | Cadastro aceitava perfil, seed fixo, JWT usado sem reconciliar o usuário. Agora há regressões de negação, permissão e reinício. Provisionamento real pendente. |
| Persistência e escala | 50 | 50 | `UserRepository` usa array local, dados somem ao reiniciar. Adotar unicidade transacional, restauração e teste multi-instância. |
| Controles de segurança da API | 50 | 50 | Helmet, Zod, bcrypt, JWT obrigatório e limite global. Faltam rotação ensaiada, auditoria de acesso e testes de abuso em ambiente autorizado. |
| Isolamento e autorização de agentes | 0 | 50 | Ferramentas declaradas por perfil. Nenhum prompt amplia a lista. Falta comprovar isolamento e revogação no executor. |
| Governança estrutural | 70 | 70 | Seis verificações locais, incluindo regeneração esperada e avaliação lexical. Links cobrem 62 documentos. Testes negativos exercitam migração e integridade. |
| Histórico e políticas | 50 | 50 | JSONL, scripts de snapshot, limites e artefatos. Upload sem restauração explícita do histórico anterior no CI. Validar continuidade entre runners. |
| Exportação HTTP em integração local | 70 | 70 | `tests-export-http-integration.mjs` usa servidor local, ACK, timeout e retry. Falta homologar destino real. |
| Dados de auditoria de pacotes de exemplo | 20 | 20 | Fixtures pnpm e Yarn exercitam ferramentas, sem representar serviços de produção. Resultados separados no JSON, histórico, painel e comentário de PR. |
| Instalação reproduzível da API | 0 | 70 | `package-lock.json` ignorado e `npm audit` em cópia limpa devolve ENOLOCK. Lock novo e instalação limpa testados em Linux. Validar outros alvos. |
| Auditoria de dependências | 50 | 70 | H1.2 valida resumos e erros com 22 testes locais. Serviços e fixtures separados. Cobrar verificações obrigatórias e tratar dependências de desenvolvimento. |
| Testes da API | 70 | 70 | Jest e Supertest em três suítes após H1.2. Escopo de cobertura limitado por `jest.config.cjs`. Adicionar contratos e concorrência. |
| Integração contínua | 50 | 50 | Dois workflows em `.github/workflows` sem build/test da API na base. Jobs locais validados. Execução remota pendente. A consulta ao GitHub mostrou `main` sem proteção. |
| Entrega, infraestrutura e recuperação | 0 | 0 | Sem implantação executável ou infraestrutura versionada da aplicação. Ensaiar rollback e restauração antes de publicar. |
| Observabilidade | 50 | 50 | Pino, saúde e snapshots. Eventos locais por missão. Faltam agregação, traces, alertas e SLO medidos. Instrumentar e revisar dados em URLs. |
| Frontend e UX operacional | 0 | 0 | Swagger é uma interface de documentação. Falta aplicação para missões, decisões e intervenções. Validar acessibilidade. |
| Dashboard | 50 | 50 | `DASHBOARD.md` recebe KPIs via script. Snapshot estático atualizado para H1.4. Mostrar origem e validade de cada série. |
| Documentação | 50 | 50 | Guia, README e instruções apontam ao catálogo atual. A documentação histórica registra contagens de outras versões. Revisar exemplos periodicamente. |
| Custos e sustentabilidade | 0 | 0 | Sem medição por missão, tokens, energia ou fatura. Instrumentar antes de propor economia. |
| Predição, gêmeo, simulação e autorrecuperação | 0 | 0 | Não há séries rotuladas nem experimento de recuperação da aplicação. Retry de exportação cobre só transporte. |
| Prontidão para produção | 0 | 0 | Inexistente como evidência de release. Exigir controles de identidade, persistência, SLO e recuperação verificáveis. |

## Como repetir o inventário

Na raiz, use `git ls-files | wc -l` no commit inicial, `git grep -l 'Define what this custom agent does' c151800 -- .github/agents | wc -l`, `git grep -l runCommands c151800 -- .github/prompts | wc -l` e os comandos em [Benchmarks](BENCHMARKS.md). Faça medições novas em cópia limpa. Arquivos gerados em `backend-api/coverage` e relatórios `latest-*` existentes não constituem evidência de uma execução nova.
