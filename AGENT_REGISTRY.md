# Registro de capacidades

Cada `agents/<id>.md` é a fonte do comportamento de um perfil. A identidade da revisão é o caminho mais a versão Git. O [catálogo](DASHBOARD.md) organiza os 23 perfis. A [matriz](tools/governance/parity-matrix.md) relaciona cada fonte ao agente em `.github/agents/<id>.agent.md` e ao prompt em `.github/prompts/<id>.prompt.md`.

## Gerar e conferir

```bash
node tools/governance/catalog.mjs --write
node tools/governance/catalog.mjs
node --test tools/governance/tests-agent-catalog.mjs
node tools/governance/run-governance.mjs
```

O primeiro comando substitui as cópias geradas. Revise o diff antes de integrá-lo. Sem argumentos, o comando confere o conteúdo sem alterar arquivos. O gerador extrai Identidade, Objetivo, Responsabilidades, Contrato de uso e Roteiro do prompt. As demais seções servem como referências. Cada contrato define entrada, entrega, aceite e limite. O roteiro e a identidade usam o mesmo nome profissional.

## Acesso declarado

A lista de ferramentas fica separada do texto dos perfis, em `tools/governance/agent-catalog.mjs`. Todos solicitam `read` e `search`. Apenas api, backend, data-engineer, documentation-engineer, frontend, full-stack, ml-engineer, mobile e test-automation-engineer solicitam também `edit`. Os prompts selecionam o agente correspondente e não declaram ferramentas extras. Nenhum perfil solicita terminal, rede ou delegação. O cliente precisa aplicar as restrições. Esses metadados não constituem isolamento de execução.

## Migração e compatibilidade

Os 50 templates numerados foram preservados em `archive/copilot-v1/` com extensão final `.txt`. O [mapa](AGENT_MIGRATION.md) registra os destinos. Por exemplo, o perfil backend cobre implementação GraphQL e o perfil api trata os testes de contrato. A migração agrupa tarefas, sem combinar permissões de perfis antigos. O comando local aceita os IDs numerados. No editor, use os nomes canônicos atuais.

Para revisar uma tarefa sem chamada de IA, siga o [exemplo de cadastro](USAGE.md). Se o cliente não reconhecer o formato, suspenda o uso nesse cliente, preserve o diff e retorne ao conjunto de arquivos de uma revisão compatível. Não ative simultaneamente os dois catálogos.

## Contrato proposto para entrada no registro

| Grupo | Campos obrigatórios e validação |
|---|---|
| Identidade | ID estável, versão semântica, organização, proprietário, estado, digest da definição e assinatura de origem confiável. |
| Capacidade | Especialização, responsabilidades, limites explícitos, schemas de entrada e saída, versões compatíveis, dados permitidos. |
| Execução | Ferramentas e recursos permitidos, teto de tokens, tempo, tentativas e custo, política versionada, risco e aprovador. |
| Evidência | Critérios de sucesso, suíte, ambiente, resultados por versão, histórico de missões, falhas, custo e incidentes. |

O registro interno poderá publicar guias, ferramentas, estratégias, padrões e resultados pelos mesmos controles. Distinguir conteúdo informativo de código executável. Reputação por tipo de tarefa inclui tamanho da amostra, falhas e intervalo temporal. Sem amostra, exibir desconhecida. Proibir instalação automática. Extensões externas exigem proveniência, licença, SBOM, assinatura verificável, compatibilidade e ensaio isolado. Revogação prevalece sobre reputação.
