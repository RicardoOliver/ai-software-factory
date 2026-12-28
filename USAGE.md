# 📖 Como Usar — AI Software Factory v2.0.0

O catálogo tem 23 perfis. Cada perfil gera um agente personalizado e um prompt para VS Code. Consulte o [registro](AGENT_REGISTRY.md) e a [migração dos 50 nomes históricos](AGENT_MIGRATION.md).

## Início rápido

1. Abra a raiz com `code ai-software-factory.code-workspace` e habilite o Copilot Chat em um workspace confiável.
2. No seletor de agentes, escolha `backend`. Para o roteiro guiado, digite `/backend` no chat e preencha a tarefa.
3. Confira as ferramentas apresentadas. O catálogo limita os perfis a leitura e busca e permite edição somente para alguns. Terminal, rede e delegação não estão na lista.
4. Revise as mudanças e execute os testes localmente. Um prompt enviado não comprova execução de testes ou de outros perfis.

Exemplo de tarefa para o perfil backend:

> Revise o cadastro em backend-api, sem editar arquivos. Explique como verificar que o campo role é rejeitado com 400 e que uma conta comum recebe 403 nas estatísticas administrativas. Cite as rotas e os testes existentes.

Para preparar a mesma solicitação localmente com Node.js, sem enviar dados ou chamar um modelo:

```bash
node tools/governance/catalog.mjs --prepare backend "Revise o cadastro em backend-api, sem editar arquivos. Explique como verificar que o campo role é rejeitado com 400 e que uma conta comum recebe 403 nas estatísticas administrativas. Cite as rotas e os testes existentes."
```

O JSON mostra o ID resolvido, as ferramentas declaradas, as instruções e a tarefa. `05-backend-engineer` também resolve para `backend` nesse comando. No editor, use o nome canônico.

## Missão local

Na raiz de uma cópia confiável em Linux, com Node 20 ou 24, planeje uma auditoria de prompts. A seleção aceita nomes atuais, aliases do catálogo ou `all` para os 23 perfis. O número opcional é o limite em milissegundos por execução.

```bash
node tools/mission/cli.mjs plan backend,security-auditor 10000
```

Leia `plan.steps`, os percentuais mínimos e os limites. Copie `id` e `approval` do JSON para as variáveis abaixo. Só execute `run` se o plano corresponder ao escopo pretendido. O identificador de aprovação confirma a revisão exata do diário local. Qualquer pessoa com acesso aos arquivos pode consultá-lo.

```bash
ID='substitua-pelo-id'
APROVACAO='substitua-pelo-approval'
node tools/mission/cli.mjs run "$ID" "$APROVACAO"
node tools/mission/cli.mjs status "$ID"
```

- Para cancelar antes ou durante o trabalho, use `node tools/mission/cli.mjs cancel "$ID"` em outro terminal com o mesmo ID ou Ctrl+C durante `run`. A primeira gravação terminal prevalece. Uma missão cancelada permanece encerrada.
- Após queda do processo, consulte `status`. Em `interrupted`, revise os resultados e atualize `APROVACAO` com o novo `approval`. Repita `run` para continuar no primeiro perfil sem resultado. A tentativa interrompida continua contabilizada. Mudança do avaliador, das entradas ou do aceite exige novo plano.
- `passed` indica que todos os mínimos lexicais foram atingidos. `rejected` aponta falhas em `results`. `timed_out`, `expired`, `exhausted` e `failed` exigem diagnóstico antes de criar outro plano. `run` retorna 0 em sucesso, 1 se a execução devolve estado sem aprovação dos critérios e 2 em erro ou recusa. `status` e `cancel` devolvem o estado mesmo quando o aceite falhou.
- O diário fica em `.factory-missions/<id>/`, fora do Git. Preserve a pasta para retomar. Não envie segredos nem edite o diário. O executor só calcula correspondência de termos em memória. Não há inferência, execução do texto dos prompts ou envio de dados.

Para repetir os testes de cancelamento e recuperação em uma cópia temporária, use `node --test tools/mission/tests.mjs`. Confira os [limites operacionais](AUTONOMY_POLICY.md).

## Verificações e escopo

```bash
node tools/governance/catalog.mjs
node --test tools/governance/tests-agent-catalog.mjs
node tools/governance/run-governance.mjs
```

A última etapa atualiza os relatórios locais. Consulte o [guia de governança](tools/governance/README.md). As configurações pertencem ao workspace. Ao trabalhar com outros projetos, confirme a descoberta dos arquivos na janela correspondente. Evite copiar toda a pasta `.github`, que também contém pipelines.

Os exemplos a seguir descrevem etapas coordenadas por uma pessoa. Para operações externas, peça um plano para revisão e preserve as aprovações necessárias.

## 🎯 Casos de Uso Principais

### Caso 1: Implementar uma Nova Feature (Workflow Completo)

**Objetivo:** Implementar pagamento com PIX do zero até produção

**Passo 1: Design da Arquitetura**
```
/solution-architect

"Design uma arquitetura de sistema para:
- Novo endpoint de pagamento com PIX
- Integração com gateway
- Tratamento de webhooks
- Implementar segundo C4 model"
```

**Passo 2: Implementação Backend**
```
/backend

"Implemente o endpoint POST /payments/pix com:
- Validação de input
- Integração com gateway (Stripe/MercadoPago)
- Tratamento de erros
- Logging estruturado"
```

**Passo 3: Testes de Qualidade**
```
/qa-architect

"Crie estratégia de testes para:
- Testes unitários do serviço de pagamento
- Testes de integração com webhook
- Testes E2E do fluxo completo"
```

**Passo 4: Revisão de Código**
```
/tech-lead

"Revise este PR usando framework 8-dimensões:
[Colar URL do PR]"
```

**Passo 5: Auditoria de Segurança**
```
/security-auditor

"Revise segurança de:
- Autenticação do webhook
- Proteção de dados de pagamento
- Compliance PCI-DSS"
```

**Passo 6: Deploy para Produção**
```
/release

"Prepare release v2.5.0 com:
- Versionamento SemVer
- Changelog gerado
- Plano de deploy blue-green"
```

---

### Caso 2: Investigar Bug em Produção (2 horas)

**Objetivo:** "Usuários não conseguem fazer login em iOS"

**Passo 1: Investigação**
```
/tech-lead

"Investigar por que usuários iOS não conseguem fazer login:
- Stack trace: [colar erro]
- Quando começou: [data/hora]
- Quantos usuários: [%]"
```

**Passo 2: Análise de Performance**
```
/monitoring-engineer

"Verificar métricas no período do bug:
- Taxa de erro da API /auth/login
- Latência do servidor
- Conexões de banco de dados"
```

**Passo 3: Implementar Fix**
```
/backend

"Corrija o bug de autenticação iOS:
- Root cause: [do bug-investigator]
- Solução: [sugestão]
- Inclua testes de regressão"
```

**Passo 4: Response em Produção**
```
/monitoring-engineer

"Conduzir post-mortem usando 5 Porquês:
- O que falhou: Login iOS
- Por que: [investigação]
- Ações preventivas"
```

---

### Caso 3: Preparar Release para Produção (1 hora)

**Objetivo:** Liberar v3.0.0 com breaking changes

**Passo 1: Planejar Release**
```
/release

"Preparar release v3.0.0:
- Commits: [range git]
- Tipo: MAJOR (breaking changes)
- Gerar CHANGELOG"
```

**Passo 2: Validar Segurança**
```
/security-auditor

"Executar security audit completo com:
- SAST scanning
- Dependency check
- OWASP Top 10 review"
```

**Passo 3: Testes de Performance**
```
/performance

"Executar performance testing:
- Load test (1000 usuários)
- Stress test (encontrar breaking point)
- Spike test (sudden 10x increase)
- Soak test (8h stability)"
```

**Passo 4: Usar Checklists**

Abrir arquivo [checklists/pre-deployment.md](checklists/pre-deployment.md):
```
✅ Code quality gates (linting, testes)
✅ Security scanning (SAST, secrets)
✅ Performance baselines
✅ Database migrations validated
✅ Environment config verified
✅ Monitoring enabled
✅ Go/No-go decision
```

**Passo 5: Deploy**
```
/devops

"Planeje a entrega de v3.0.0 sem executar o deploy:
- Strategy: Blue-green
- Canary: 5% → 25% → 100%
- Monitoring: 30 minutos pós-deploy"
```

---

### Caso 4: Revisão de código assistida por IA

**Objetivo:** Propor uma sequência de revisão para PRs, com decisão humana

```
/ai-agent-orchestrator

"Desenhe um workflow LangGraph para apoiar a revisão:
- Analisar qualidade do código (SOLID, DRY, complexidade)
- Security scan automático (OWASP Top 10)
- Testes independentes e aprovação por revisor humano
- Interrupção quando faltar evidência ou após 3 rodadas
- Rascunho de relatório para revisão antes de compartilhar"
```

**Resultado esperado:** Código Python/TypeScript com grafo LangGraph, DataLoader, guardrails e observabilidade LangSmith.

---

### Caso 5: Security-First Feature (NOVO)

**Objetivo:** Desenvolver feature com segurança integrada desde o início

**Passo 1: Threat Modeling com IA**
```
/security-auditor

"Gerar threat model STRIDE para:
- Componente: API de transferência bancária
- Fluxo: Cliente → HTTPS → API Gateway → Transfer Service → DB
- Registrar as evidências e incertezas de cada risco identificado"
```

**Passo 2: Design com Security by Design**
```
/solution-architect

"Projetar arquitetura considerando:
- Threat model do passo anterior
- Zero Trust networking
- Secrets dinâmicos com Vault"
```

**Passo 3: Pipeline com SBOM e Assinatura**
```
/security-auditor

"Recomende controles para o pipeline com:
- SAST: Semgrep + CodeQL
- SCA: Trivy + OSV Scanner
- SBOM gerado com Syft
- Assinatura keyless com Sigstore/Cosign"
```

---

## Catálogo de especialistas

Veja os 23 comandos por domínio no [dashboard](DASHBOARD.md). O comando `/ai-agent-orchestrator` propõe uma sequência de trabalho. Cada etapa exige execução e verificação próprias.

## 📋 Usando os 6 Checklists

### Pre-Deployment Checklist
**Quando:** 30-45 min antes de deploy
**Arquivo:** [checklists/pre-deployment.md](checklists/pre-deployment.md)

**Exemplo:**
```
/devops

"Executar pre-deployment checklist para v2.5.0:
- Código passou em quality gates?
- Security scanning passou?
- Performance baselines OK?
- Database migration testada?
- Monitoring habilitado?
- Go/no-go decision: YES/NO"
```

### Code Review Checklist (8 Dimensões)
**Quando:** Toda PR antes de merge
**Arquivo:** [checklists/code-review.md](checklists/code-review.md)

**Exemplo:**
```
/tech-lead

"Revisar PR usando 8-dimensões:
[PR URL]

1. Context & Scope ✅
2. Design & Architecture ✅
3. Correctness ✅
4. Security ✅
5. Tests ✅
6. Maintainability ✅
7. Performance ✅
8. Breaking Changes ✅"
```

### Security Audit Checklist
**Quando:** Antes de release crítica
**Arquivo:** [checklists/security-audit.md](checklists/security-audit.md)

**Exemplo:**
```
/security-auditor

"Executar security audit OWASP completo:
- A01: Broken Access Control ✅
- A02: Cryptographic Failures ✅
- A03: Injection ✅
- A04: Insecure Design ✅
- A05: Security Misconfiguration ✅
- A06: Vulnerable Components ✅
- A07: Auth Failures ✅
- A08: Data Integrity ✅
- A09: Logging & Monitoring ✅
- A10: SSRF ✅"
```

### Incident Response Playbook
**Quando:** Produção está em falha
**Arquivo:** [checklists/incident-response.md](checklists/incident-response.md)

**Exemplo:**
```
/monitoring-engineer

"Responder a incidente em produção:
- Severity: SEV-2
- Affected: Payment API
- Error rate: 5%
- Action taken: [rollback/scale-up]"
```

### Performance Testing Workflow
**Quando:** Antes de release para validar performance
**Arquivo:** [checklists/performance-testing.md](checklists/performance-testing.md)

**Exemplo:**
```
/performance

"Executar performance testing:
- Load test: 1000 users × 5 min
- Stress test: Find breaking point
- Spike test: 10x sudden increase
- Soak test: 8h stability"
```

### Release Checklist (SemVer)
**Quando:** Antes de liberar para produção
**Arquivo:** [checklists/release.md](checklists/release.md)

**Exemplo:**
```
/release

"Liberar v2.5.0:
- Version: MINOR (novo endpoint)
- Changelog: Gerado ✅
- Tests: Passando ✅
- Security: Auditado ✅
- Go/No-go: GO ✅"
```

---

## 🔄 Workflows Completos (Multi-Agent)

### Workflow 1: Feature Completa (Do Zero até Produção)

```
1. /solution-architect
   └─ System design, C4 diagrams

2. /backend
   └─ API implementation

3. /frontend
   └─ UI components

4. /test-automation-engineer
   └─ E2E test automation

5. /tech-lead
   └─ 8-dimension PR review

6. /security-auditor
   └─ Security audit

7. /performance
   └─ Load & stress testing

8. /release + /devops
   └─ Deploy blue-green

9. /monitoring-engineer
   └─ 30-min post-deployment
```

**Tempo total:** 2-3 dias
**Agentes envolvidos:** 9
**Checklists usados:** Pre-Deployment, Code Review, Security Audit, Release

---

### Workflow 2: Bug Investigation & Fix

```
1. /tech-lead
   └─ Root cause analysis (5 Porquês)

2. /monitoring-engineer
   └─ Check metrics & dashboards

3. /backend
   └─ Implement fix

4. /test-automation-engineer
   └─ Add regression test

5. /tech-lead
   └─ Review hotfix

6. /monitoring-engineer
   └─ Post-mortem & lessons learned
```

**Tempo total:** 2-4 horas
**Agentes envolvidos:** 6
**Checklists usados:** Incident Response

---

### Workflow 3: Microservices Architecture

```
1. /solution-architect
   └─ Design bounded contexts, sagas

2. /backend (× N serviços)
   └─ Implement each service

3. /api
   └─ Consumer-provider tests (Pact)

4. /kubernetes-specialist
   └─ Deploy & scale services

5. /monitoring-engineer
   └─ Distributed tracing, centralized logs

6. /security-auditor
   └─ Secrets management, service mesh
```

**Tempo total:** 3-5 dias
**Agentes envolvidos:** 8
**Checklists usados:** Pre-Deployment, Security Audit

---

## 💡 Dicas & Melhores Práticas

### Tip 1: Começar com o Orchestrator
Para tarefas complexas, comece com o orchestrator:
```
/ai-agent-orchestrator

"Coordenar implementação de:
[descrição da tarefa]

Sugerir sequência de agents para executar"
```

### Tip 2: Copiar Contexto da Stack Trace
Quando investigar bugs, copie informações específicas:
```
✅ BOM: Stack trace sem segredos ou dados pessoais
✅ BOM: Request ID / Correlation ID
✅ BOM: Logs contextuais sanitizados
✅ BOM: Timestamp exato
❌ RUIM: "Não funciona"
```

### Tip 3: Usar os Checklists como Referência Rápida
Abra os arquivos markdown dos checklists em um split pane:
- Esquerda: Código / Terminal
- Direita: [checklists/code-review.md](checklists/code-review.md) ou [checklists/pre-deployment.md](checklists/pre-deployment.md)

### Tip 4: Customizar para Sua Empresa
Editar os arquivos para incluir:
- SLOs específicos (latência p99, error rate threshold)
- Contatos de emergência (on-call rotation)
- Políticas internas (deployment windows, escalation paths)

### Tip 5: Versionar os Checklists
```bash
git commit -am "Updated pre-deployment checklist with new SLOs"
git tag -a checklist-v1.1 -m "Checklist updates"
```

---

## 🔍 Encontrar o Agent Certo

**Usar quando você precisa de...**

| Necessidade | Agent | Comando |
|------------|-------|---------|
| Arquitetar novo sistema | `/solution-architect` | Design C4 |
| Implementar API | `/backend` | `/backend` |
| Revisar código | `/tech-lead` | `/tech-lead` |
| Investigar bug | `/tech-lead` | `/tech-lead` |
| Testar performance | `/performance` | `/performance` |
| Planejar deploy | `/devops` | `/devops` |
| Auditoria segurança | `/security-auditor` | `/security-auditor` |
| Response incidente | `/monitoring-engineer` | `/monitoring-engineer` |
| Coordenar múltiplos | `/ai-agent-orchestrator` | `/ai-agent-orchestrator` |

---

## Dúvidas frequentes

- O agente não aparece? Confirme o workspace, a versão do editor, o suporte a agentes personalizados e a ativação do Copilot Chat. Execute o validador local.
- Precisa adaptar um perfil? Altere `agents/<id>.md` e siga [CONTRIBUTING.md](CONTRIBUTING.md).
- Os checklists funcionam offline? Os documentos Markdown podem ser lidos localmente. A execução de ações requer as ferramentas e autorizações correspondentes.

## 🎓 Recursos Adicionais

- [Catálogo de 23 perfis](DASHBOARD.md)
- [Guia do Orchestrator](.github/copilot-instructions.md)
- [Exemplos de Uso Completos](examples/usage-examples.md)
- [Guia dos Checklists](checklists/README.md)
- [CHANGELOG com atualizações](CHANGELOG.md)

---

## 📞 Suporte

**Problema com um agent?**
1. Verifique se o agent existe em `agents/`
2. Confirme que o VS Code está aberto no workspace correto
3. Copilot Chat pode estar desconectado - reconecte
