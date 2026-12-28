# 📊 AI Software Factory — Metrics Dashboard

Painel estático. A seção automática preserva o snapshot datado do repositório. A política histórica não comprova uma auditoria atual. Consulte as [medições locais](BENCHMARKS.md) e [riscos](RISK_REGISTER.md).

| Sinal | Evidência até H1.4 |
|---|---|
| Perfis e prompts | 23 pares. 23 testes lexicais aprovados. |
| Agentes personalizados | 23 definições geradas e 38 testes locais aprovados. [50 nomes mapeados](AGENT_MIGRATION.md). Operação no Copilot sem validação. |
| API local | Build aprovado e 16 testes aprovados. Armazenamento volátil. |
| Dependências da API | Zero alertas no recorte de produção. Com desenvolvimento, 18 entradas moderadas. |
| Auditoria | 22 testes de contrato passaram localmente. `main` sem verificações obrigatórias na consulta. |
| [Missão local](USAGE.md#missão-local) | 23 prompts aprovados em 23 tentativas. 19 testes de controle e recuperação aprovados. |
| Custos, satisfação, incidentes e disponibilidade | Sem telemetria operacional. |

<!-- governance-metrics:start -->
## Governance KPIs (Auto)

Updated at: 2026-12-28T01:17:16.487Z

| KPI | Value |
|-----|-------|
| Agents inventory | 23 |
| Prompt inventory | 23 |
| Checklists (md/yaml) | 7/6 |
| Parity coverage | 23/23 (100%) |
| Dependency policy | threshold=critical, policy=PASS |
| Services (runtime) | completed=1, skipped=1, errors=0, findings=0 |
| Fixtures | completed=2, skipped=0, errors=0, findings=0 |
| Dependency managers (both scopes) | npm:pass=1,fail=0,skip=1,execErr=0 · pnpm:pass=1,fail=0,skip=0,execErr=0 · yarn:pass=1,fail=0,skip=0,execErr=0 |
| Last 7 snapshots pass rate | 97.96% (48/49) |
| Manager reliability (7d) | npm:100% · pnpm:100% · yarn:100% |

<!-- governance-metrics:end -->

## 🤖 Catálogo de 23 Agents Consolidados

### Tier 1: Strategy & Leadership (4 agents)
| Agent | Arquivo | Prompt | Responsabilidade |
|-------|---------|--------|------------------|
| Solution Architect | `agents/solution-architect.md` | `/solution-architect` | Arquitetura de soluções |
| Tech Lead | `agents/tech-lead.md` | `/tech-lead` | Liderança técnica de equipes |
| Chief Architect | `agents/chief-architect.md` | `/chief-architect` | Arquitetura corporativa |
| Product Owner | `agents/product-owner.md` | `/product-owner` | Definição de requisitos |

### Tier 2: Development (6 agents)
| Agent | Arquivo | Prompt | Stack |
|-------|---------|--------|-------|
| Backend Engineer | `agents/backend.md` | `/backend` | Node.js, APIs REST |
| Frontend Engineer | `agents/frontend.md` | `/frontend` | React, SPA |
| Mobile Engineer | `agents/mobile.md` | `/mobile` | React Native, Apps |
| Full-Stack Engineer | `agents/full-stack.md` | `/full-stack` | End-to-end features |
| API Test Engineer | `agents/api.md` | `/api` | Testes de contrato de APIs |
| Database Specialist | `agents/database-specialist.md` | `/database-specialist` | Modelagem de dados |

### Tier 3: Quality (4 agents)
| Agent | Arquivo | Prompt | Especialidade |
|-------|---------|--------|-----------------|
| QA Architect | `agents/qa-architect.md` | `/qa-architect` | Estratégia de testes |
| Test Automation Engineer | `agents/test-automation-engineer.md` | `/test-automation-engineer` | Automação de testes |
| Security Auditor | `agents/security-auditor.md` | `/security-auditor` | Segurança & threat modeling |
| Performance Engineer | `agents/performance.md` | `/performance` | K6, JMeter, SLAs |

### Tier 4: Infrastructure (4 agents)
| Agent | Arquivo | Prompt | Especialidade |
|-------|---------|--------|-----------------|
| DevOps Engineer | `agents/devops.md` | `/devops` | CI/CD, Deploy |
| Cloud Architect | `agents/cloud-architect.md` | `/cloud-architect` | AWS/Azure/GCP |
| Kubernetes Specialist | `agents/kubernetes-specialist.md` | `/kubernetes-specialist` | K8s, Orchestration |
| Monitoring Engineer | `agents/monitoring-engineer.md` | `/monitoring-engineer` | Observabilidade, SLOs |

### Tier 5: Data & AI (3 agents)
| Agent | Arquivo | Prompt | Especialidade |
|-------|---------|--------|-----------------|
| Data Engineer | `agents/data-engineer.md` | `/data-engineer` | ETL, Pipelines |
| ML Engineer | `agents/ml-engineer.md` | `/ml-engineer` | Modelos, Treinamento |
| AI Agent Orchestrator | `agents/ai-agent-orchestrator.md` | `/ai-agent-orchestrator` | LangGraph, CrewAI |

### Tier 6: Auxiliary (2 agents)
| Agent | Arquivo | Prompt | Função |
|-------|---------|--------|--------|
| Documentation Engineer | `agents/documentation-engineer.md` | `/documentation-engineer` | Docs, OpenAPI |
| Release Manager | `agents/release.md` | `/release` | Versionamento, Releases |

---

## ✅ Checklists de Produção

| Checklist | Markdown | YAML | Fases | Uso Recomendado |
|-----------|----------|------|-------|-----------------|
| Pre-Deployment | `checklists/pre-deployment.md` | `pre-deployment.yaml` | 7 | 30-45min antes de deploy |
| Code Review | `checklists/code-review.md` | `code-review.yaml` | 8 dimensões | Durante PR review |
| Security Audit | `checklists/security-audit.md` | `security-audit.yaml` | OWASP A01-A10 | Antes de produção |
| Incident Response | `checklists/incident-response.md` | `incident-response.yaml` | SEV-1 a SEV-4 | Durante incidentes |
| Performance Testing | `checklists/performance-testing.md` | `performance-testing.yaml` | 4 tipos de teste | Antes de release |
| Release Checklist | `checklists/release.md` | `release.yaml` | SemVer + rollback | Durante releases |

---

## Evolução do painel

Os [fluxos de desenvolvimento](workflows/development-workflow.md) descrevem papéis. Consulte [arquitetura](ARCHITECTURE.md) para a proposta de acompanhamento de missões e [roadmap](ROADMAP.md) para os critérios do piloto.
