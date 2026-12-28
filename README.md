# 🤖 AI Software Factory

> [Vision 2040](VISION_2040.md) · [Implementação e evidências](IMPLEMENTATION_STATUS.md) · [Maturidade](MATURITY_MATRIX.md) · [Roadmap](ROADMAP.md)

Cada um dos 23 perfis de engenharia gera um agente personalizado e um prompt para o VS Code. A governança verifica a correspondência dos arquivos, os contratos e os padrões textuais. A API de referência permite testar casos concretos. O [coordenador local](USAGE.md#missão-local) executa uma auditoria de prompts com autorização e retomada. A avaliação de respostas de modelos continua pendente.

## Catálogo de perfis

| Tier | Agents | Responsabilidade |
|------|--------|------------------|
| 🏗️ **Tier 1: Strategy** | solution-architect, tech-lead, chief-architect, product-owner | Visão, arquitetura, priorização |
| 💻 **Tier 2: Development** | backend, frontend, mobile, full-stack, api, database-specialist | Implementação end-to-end |
| ✅ **Tier 3: Quality** | qa-architect, test-automation-engineer, security-auditor, performance | Testes, segurança, performance |
| 🔧 **Tier 4: Infrastructure** | devops, cloud-architect, kubernetes-specialist, monitoring-engineer | Deploy, escalabilidade, observabilidade |
| 📊 **Tier 5: Data & AI** | data-engineer, ml-engineer, ai-agent-orchestrator | ETL, ML, orquestração de agentes |
| 🎓 **Tier 6: Auxiliary** | documentation-engineer, release | Documentação, releases |

Consulte o [registro](AGENT_REGISTRY.md), o [catálogo de perfis](DASHBOARD.md) e o [mapa dos 50 nomes históricos](AGENT_MIGRATION.md). Para conferir uma tarefa sem enviar dados a um modelo, use o [cliente local](USAGE.md).

## 🚀 Início Rápido (5 minutos)

### 1. Clonar o Repositório
```bash
git clone https://github.com/RicardoOliver/ai-software-factory.git
cd ai-software-factory
```

### 2. Abrir no VS Code
```bash
code ai-software-factory.code-workspace
```

### 3. Abrir Copilot Chat
- Pressione `Ctrl+Shift+I` (Windows/Linux) ou `Cmd+Shift+I` (Mac)
- Ou clique no ícone do Copilot na sidebar

### 4. Experimentar um prompt
```
/backend
"Crie um endpoint POST /users com validação de email"

/solution-architect
"Desenhe uma arquitetura escalável para e-commerce"

/devops
"Proponha um pipeline CI/CD com GitHub Actions"

/ai-agent-orchestrator
"Proponha um plano de coordenação com LangGraph"

/kubernetes-specialist
"Proponha a configuração de um cluster Kubernetes com auto-scaling"
```

Selecione o agente no chat ou use o prompt correspondente. Revise as ferramentas oferecidas pelo cliente antes de prosseguir. Para conferir os artefatos localmente, execute `node tools/governance/catalog.mjs`.

## API de referência local

Em Bash com Node.js 24, a partir da raiz, use uma chave efêmera para desenvolvimento.

```bash
cd backend-api
npm ci
export JWT_SECRET="$(openssl rand -base64 32)"
npm run build
npm test -- --runInBand
npm run dev
```

Consulte [contratos e limites da API](backend-api/README.md). A aplicação mantém usuários em memória e inicia sem administrador. O exemplo testa uma implementação existente. A autoria e qualidade de uma geração por IA exigem outro experimento.

## 🧠 Taxonomia: Diferença Prática Entre Cada Conceito

Muitas pastas (`agents/`, `skills/`, `rules/`, `knowledge/`, `workflows/`, `checklists/`). Qual a diferença **de verdade**?

### Resumo Prático

| Conceito | **O Que É** | **Onde Vive** | **Quando Usar** | **Exemplo Real** |
|----------|-----------|-------------|----------------|-----------------|
| **Agent** | Uma persona especializada com identidade, objetivo e responsabilidades | `agents/backend.md` | Invoque via `/backend` no Copilot | "Crie um endpoint POST com validação" |
| **Prompt** | Instruções executáveis (frontmatter + corpo) enviadas ao LLM | `.github/prompts/backend.prompt.md` | Automático quando você chama `/backend` | Mesmo do agent, mas em formato estruturado |
| **Skill** | Guia Markdown reutilizável | `skills/` | Um agent chama: "use a skill de refatoração" | `skills/backend/backend-skills.md` |
| **Knowledge** | Referência documentada — padrões, convenções, arquitetura | `knowledge/conventions.md` | Agent consulta durante o trabalho | "Veja em knowledge/conventions.md como nomear endpoints" |
| **Rule** | Regra de decisão — quando usar A vs B? | `rules/decision-rules.md` | Agent segue regra para escolher tecnologia | "Se dataset < 100K, use REST; se > 1M, GraphQL" |
| **Workflow** | Orquestração — sequência de agents trabalhando juntos | `workflows/development-workflow.md` | Você coordena: design → backend → frontend → test → deploy | "Siga este workflow para features novas" |
| **Checklist** | Lista verificável com critérios de pronto (DoD) | `checklists/pre-deployment.yaml` | Executar no CI ou manualmente | "Antes de fazer deploy: testes passando? Docs atualizadas?" |

### 🧩 Diagrama de Fluxo

```
Você invoca: /backend
    ↓
Copilot carrega: .github/prompts/backend.prompt.md
    ↓
Backend Agent executa, consultando:
    • knowledge/conventions.md (padrões)
    • rules/decision-rules.md (decisões)
    • skills/backend/backend-skills.md (guia)
    ↓
Agent entrega código
    ↓
Você aplica: checklists/code-review.yaml
    ↓
Workflow sequencial: design → frontend → devops → checklists/pre-deployment.yaml
```

**Modelo mental:** 
- **Agent** = Quem faz (persona)
- **Prompt** = Como invocar (instrução)
- **Skill** = Guia compartilhado
- **Knowledge** = Base de referência
- **Rule** = Critério de decisão
- **Workflow** = Pipeline multi-agent
- **Checklist** = Gate de qualidade

---

## 🎯 Como Usar

### Opção 1: Workspace Compartilhado ⭐ RECOMENDADO

Exemplo de organização em subpastas:

```
ai-software-factory/
├── agents/
├── checklists/
├── seu-projeto-api/
├── seu-projeto-frontend/
└── seu-projeto-mobile/
```

```bash
# Abrir workspace
code ai-software-factory.code-workspace

# Verifique a descoberta de prompts no workspace selecionado
```

### Opção 2: Multi-Workspace

Abrir `ai-software-factory` + seu projeto em paralelo:

```bash
code ai-software-factory
# E em outro terminal:
code seu-projeto-api/
```

---

## 📚 Catálogo Completo de 23 Agents

A consolidação v2.0.0 organizou todos os agents em **6 tiers estratégicos** com responsabilidades claras e sem sobreposição.

**Referências do catálogo**

👉 **[DASHBOARD.md](DASHBOARD.md)** — Catálogo de perfis por grupo
👉 **[ANALYSIS_AGENT_CONSOLIDATION.md](ANALYSIS_AGENT_CONSOLIDATION.md)** — Rationale: por que consolidamos 53 → 23

Alguns destaques:

| Tier | Agentes | Stack |
|------|---------|-------|
| **Strategy** | solution-architect, tech-lead, chief-architect, product-owner | C4 models, roadmaps, prioritization |
| **Development** | backend, frontend, mobile, full-stack, api, database-specialist | Node.js, React, React Native, REST/GraphQL |
| **Quality** | qa-architect, test-automation-engineer, security-auditor, performance | Test strategy, automation frameworks, threat modeling |
| **Infrastructure** | devops, cloud-architect, kubernetes-specialist, monitoring-engineer | CI/CD, K8s, AWS/Azure/GCP, SLOs |
| **Data & AI** | data-engineer, ml-engineer, ai-agent-orchestrator | ETL, ML training, LangGraph/CrewAI |
| **Auxiliary** | documentation-engineer, release | OpenAPI docs, semantic versioning |

---

## Verificação

A paridade verifica nomes, o frontmatter verifica chaves e a avaliação lexical compara termos. Consulte [estratégia de qualidade](QUALITY_STRATEGY.md) e [benchmarks](BENCHMARKS.md) para reproduzir as medições e avaliar seus limites.

## ✅ Checklists de Produção

| Checklist | Quando | Duração | Foco |
|-----------|--------|---------|------|
| **Pre-Deployment** | 30-45 min antes deploy | 45 min | Readiness go/no-go |
| **Code Review** | Durante PR review | Variável | 8 dimensões de qualidade |
| **Security Audit** | Antes produção | 2-3h | OWASP + compliance |
| **Incident Response** | Durante incident | Imediato | SEV-1 a SEV-4 playbook |
| **Performance Testing** | Antes release | 4-8h | Load, stress, spike, soak |
| **Release Checklist** | Durante release | 1h | SemVer + deployment |

Cada checklist vem em **2 formatos**:
- 📄 **Markdown** — Leitura humana
- 🤖 **YAML** — Automação CI/CD

---

## 💡 Casos de Uso

Exemplos de fluxos propostos. Durações ilustrativas, sem medição de execução autônoma.

### Implementar Nova Feature (2-3 dias)
```
/solution-architect  → System design
  ↓
/backend + /frontend → Implementation
  ↓
/qa-architect        → Test strategy
  ↓
/security-auditor    → Security review
  ↓
/devops              → Deployment
```

### Investigar Bug Crítico (2-4 horas)
```
/monitoring-engineer → Investigar sintomas
  ↓
/backend + /frontend → Root cause analysis
  ↓
/devops              → Deploy fix
```

### Preparar Release (1 hora)
```
checklists/pre-deployment.yaml → Revisar critérios
  ↓
/release             → SemVer versioning
  ↓
/devops              → Blue-green deployment
```

### Code Review Autônomo com IA (NOVO)
```
/ai-agent-orchestrator
"Configure um workflow LangGraph de code review autônomo
 com análise de segurança e aprovação humana"
```

### Security-First Feature (NOVO)
```
/security-auditor  → Threat model STRIDE+IA
  ↓
/solution-architect  → Architecture com security by design
  ↓
/backend             → Implementação
  ↓
/security-auditor  → SAST + SBOM + Sigstore
```

---

## Indicadores

O [dashboard](DASHBOARD.md) contém um retrato versionado de governança. Frameworks presentes em exemplos e guias não são dependências operacionais da fábrica.

## 🧭 Governance Automation (NOVO)

O projeto agora possui uma esteira executavel de governanca para evitar drift entre catalogo e repositorio.

### O que valida
- Inventario baseline (agents, prompts, checklists, skills e workflows)
- Contratos, metadados e correspondência dos 23 perfis, agentes e prompts
- Verificação dos 50 destinos históricos e das 23 avaliações lexicais
- Integridade de links internos da documentacao

### Execucao local
```bash
node tools/governance/run-governance.mjs
```

### CI automatizado
- Workflow: `.github/workflows/governance-quality.yml`
- Artefatos de governanca: `tools/governance/`

Para detalhes de arquitetura e evolucao, consulte:
- `knowledge/governance-architecture.md`
- `ROADMAP.md`
- `knowledge/mcp-governance.md`

---

## 🔒 Segurança

✅ `.gitignore` protege:
- `.env` files com secrets
- `node_modules/`, `__pycache__/`
- `.vscode/`, `.idea/` configs
- Arquivos OS-específicos

Revise também o conteúdo versionado e o histórico antes de publicar. Consulte [segurança](SECURITY_ARCHITECTURE.md).

---

## 🤝 Como Contribuir

Quer adicionar novo agent ou checklist? Veja [CONTRIBUTING.md](CONTRIBUTING.md)

1. **Novo Agent** — Siga template em `agents/`
2. **Novo Checklist** — Crie versão Markdown + YAML
3. **Bug Fix** — Abra issue com reprodução
4. **Documentação** — Melhore USAGE.md

---

## 📖 Documentação Completa

- **[DASHBOARD.md](DASHBOARD.md)** — Catálogo completo, scorecard e registro de inovações
- **[USAGE.md](USAGE.md)** — Guia completo com casos de uso e workflows
- **[CONTRIBUTING.md](CONTRIBUTING.md)** — Como contribuir novos agents
- **[Cada Agent](agents/)** — Expertise especializada com exemplos de código
- **[Cada Checklist](checklists/)** — Markdown + YAML para automação

---

## 📝 Licença

MIT License — Sinta-se livre para usar, modificar e distribuir

---

## Próximas entregas

Consulte o [roadmap incremental](ROADMAP.md).

**Pronto para usar?** → Leia [USAGE.md](USAGE.md) para começar! 🚀

<br/>

![Visualizações](https://views-counter.vercel.app/badge?pageId=RicardoOliver/ai-software-factory)

<br/>

*Se este projeto te ajudou, considera deixar uma ⭐*

</div>
