# 🤝 Guia de Contribuição

Obrigado por querer contribuir ao **AI Software Factory v2.0.0**! Este guia explica como trabalhar com os 23 agents consolidados, adicionar melhorias, e manter a qualidade.

---

## 📋 Tipos de Contribuição

- 🔧 **Agent Improvement** — Aprimoramento em agent existente (23 consolidados)
- ✅ **Novo Checklist** — Lista de verificação para novo processo
- 🐛 **Bug Fix** — Correção em agent/checklist existente
- 📚 **Documentação** — Melhorias na documentação
- ✨ **Enhancement** — Melhoria em responsabilidades de um agent
- 🎯 **Quality** — Melhorias no framework de testes (golden-file)

---

## ⚠️ Antes de Começar

A arquitetura v2.0.0 consolidou 53 → 23 agents em 6 tiers estratégicos. **Não crie novos agents** sem validar se a funcionalidade já existe. Verifique:

- [DASHBOARD.md](DASHBOARD.md) — Catálogo de 23 agents por tier
- [agents/](agents/) — Responsabilidades de cada agent existente
- [ANALYSIS_AGENT_CONSOLIDATION.md](ANALYSIS_AGENT_CONSOLIDATION.md) — Rationale da consolidação

---

## 🚀 Como Contribuir com um Agent

### Passo 1: Escolher um Agent Existente

Ao invés de criar um novo, considere aprimorar um dos 23 consolidados:

**Tier 1: Strategy** → solution-architect, tech-lead, chief-architect, product-owner  
**Tier 2: Development** → backend, frontend, mobile, full-stack, api, database-specialist  
**Tier 3: Quality** → qa-architect, test-automation-engineer, security-auditor, performance  
**Tier 4: Infrastructure** → devops, cloud-architect, kubernetes-specialist, monitoring-engineer  
**Tier 5: Data & AI** → data-engineer, ml-engineer, ai-agent-orchestrator  
**Tier 6: Auxiliary** → documentation-engineer, release  

### Passo 2: Melhorias Permitidas

Você pode:
- ✅ Aprimorar as responsabilidades de um agent existente
- ✅ Adicionar novos exemplos ou padrões
- ✅ Corrigir bugs ou imprecisões
- ✅ Melhorar a documentação
- ✅ Expandir o knowledge/rules relacionados

Você NÃO pode:
- ❌ Criar um novo agent (consolidação é final)
- ❌ Remover responsabilidades sem validação
- ❌ Alterar a estructura de 6 tiers

### Passo 3 • Editar e gerar

Edite `agents/<id>.md`. Preserve as seções Contrato de uso, Roteiro do prompt, Identidade, Objetivo e Responsabilidades. O contrato inclui Entrada, Entrega, Aceite e Limite. Cite referências existentes. A identidade e o roteiro devem usar o mesmo nome em negrito.

```bash
node tools/governance/catalog.mjs --write
node tools/governance/catalog.mjs
node --test tools/governance/tests-agent-catalog.mjs
node tools/governance/run-governance.mjs
```

Revise o diff de `.github/agents/`, `.github/prompts/` e `AGENT_MIGRATION.md` junto com a fonte. O gerador substitui os artefatos conhecidos e recusa arquivos ativos sem perfil. Não edite as cópias geradas à mão. A autorização de ferramentas é independente do texto do perfil e requer revisão específica.

### Passo 4 • Apresentar evidências

Documente o problema, a tarefa reproduzida, o aceite e os testes executados. Diferencie prévia local de sessão real no Copilot. Se houver mudança aprovada do catálogo, revise o inventário, os testes lexicais, os destinos históricos e a documentação. Não reduza critérios para fazer a verificação passar.

## ✅ Como Criar um Novo Checklist

### Passo 1: Planejar

Defina:
- **Nome**: Descritivo e único
- **Quando**: Em que momento é usado?
- **Duração**: Quanto tempo leva?
- **Responsável**: Quem executa?

### Passo 2: Criar Versão Markdown

Crie `checklists/meu-checklist.md`:

```markdown
# ✅ Meu Checklist

**Quando:** [Momento]  
**Duração:** [Tempo]  
**Responsável:** [Perfil]

## Objetivo
Qual é o objetivo desta checklist?

## Fase 1: [Nome]

### Seção 1.1: [Descrição]
- [ ] Item 1
- [ ] Item 2
- [ ] Item 3

**Critério:** O que valida sucesso?

### Seção 1.2: [Descrição]
- [ ] Item 1
- [ ] Item 2

**Critério:** O que valida sucesso?

## Fase 2: [Nome]
[Idem]

## Critério de Saída

**PROCEED se:**
- ✅ Todas as fases completadas
- ✅ Sem bloqueadores críticos

**BLOCK se:**
- ❌ Items críticos falharem
- ❌ Critérios de saída não atendidos

## Rollback Plan

Como reverter se necessário?

### Passo 1
[Descrição]

### Passo 2
[Descrição]

## Referências
- [Link relevante]
- [Documentação]
```

### Passo 3: Criar Versão YAML

Crie `checklists/meu-checklist.yaml`:

```yaml
checklist:
  name: "Meu Checklist"
  version: "1.0"
  when: "Em qual momento"
  duration_minutes: 30
  responsible_role: "Role"

phases:
  - id: "phase_1"
    name: "Nome da Fase"
    items:
      - id: "item_1.1"
        description: "Descrição"
        critical: true
        auto_check: false
        command: null
      - id: "item_1.2"
        description: "Descrição"
        critical: false
        auto_check: true
        command: "comando para verificar"

exit_criteria:
  proceed:
    - all_phases_complete
    - no_critical_failures
  block:
    - critical_item_failed
    - threshold_exceeded

thresholds:
  failure_rate: 0.0
  warning_rate: 0.1
```

### Passo 4: Enviar PR

```bash
git checkout -b add/novo-checklist
git add checklists/meu-checklist.md
git add checklists/meu-checklist.yaml
git commit -m "Add [Checklist Name] checklist"
git push origin add/novo-checklist
```

---

## 🐛 Reportar Bugs

Encontrou um problema? Abra uma **Issue** com:

```markdown
## Descrição
Descrição clara do bug.

## Passos para Reproduzir
1. Abra ...
2. Invoque ...
3. Observe ...

## Comportamento Esperado
O que deveria acontecer.

## Comportamento Atual
O que realmente acontece.

## Ambiente
- OS: [Windows/Mac/Linux]
- VS Code version: [versão]
- Agent/Checklist afetado: [nome]

## Screenshots
[Se aplicável]
```

---

## 🌟 Melhorias em Agents/Checklists Existentes

Para melhorar um agent ou checklist:

1. **Entenda** o atual (leia o arquivo)
2. **Identifique** o que melhorar
3. **Implemente** a melhoria
4. **Teste** no VS Code
5. **Envie PR** com descrição clara

**Exemplo de PR:**

```markdown
## Melhoria: [Agent/Checklist Name]

### Mudanças
- Adicionado: [o quê]
- Removido: [o quê]
- Refatorado: [o quê]

### Razão
Por que esta melhoria?

### Impacto
Qual é o impacto?

Antes:
```
[Código antigo]
```

Depois:
```
[Código novo]
```
```

---

## 📚 Melhorias na Documentação

Para melhorar USAGE.md, README.md ou guias:

1. **Identifique** a seção a melhorar
2. **Reescreva** com clareza
3. **Adicione** exemplos se necessário
4. **Valide** ligações e referências
5. **Envie PR**

---

## ✨ Convenções

### Nomes de Agents
- Use kebab-case: `backend`, `tech-lead`
- Descritivo e único
- Máximo 30 caracteres

### Estrutura de Arquivo
```
agents/nome-agent.md
.github/agents/nome-agent.agent.md
.github/prompts/nome-agent.prompt.md
```

### Markdown Style
- Use emojis para seções principais (🎯, ✅, 🐛)
- Use bold para **destaques**
- Use code blocks com syntax highlighting
- Use listas para enumerações

### Commit Messages
```
add/melhoria: Descrição breve (50 chars max)

Descrição completa explicando:
- O que foi feito
- Por que foi feito
- Impacto da mudança
```

---

## 🔄 Processo de Review

1. **Submeta PR** com descrição clara
2. **CI checks** devem passar
3. **Maintainers** revisam
4. **Melhorias** são sugeridas
5. **Aprovado** e mergeado

---

## 📞 Perguntas?

- **Documentação**: Veja [USAGE.md](USAGE.md)
- **Issues**: Abra uma issue
- **Discussões**: Use GitHub Discussions

---

## ⭐ Obrigado!

Suas contribuições fazem AI Software Factory melhor para todos! 🎉
