# Roadmap incremental 2027–2040

[Visão](VISION_2040.md) · [Estado verificado](IMPLEMENTATION_STATUS.md) · [Riscos](RISK_REGISTER.md)

As janelas orientam investimento. Uma fase depende das evidências de saída, mesmo que a data prevista passe. A governança de inventário, paridade, snapshots, políticas por gerenciador e exportação continua em [governança](tools/governance/README.md). O plano anterior está no histórico de `c151800`.

## Caminho crítico do primeiro horizonte

H1.1 e a parte local de H1.2 foram validadas. O GitHub informou `main` sem proteção. Para fechar H1.2 falta tornar as verificações obrigatórias com autorização administrativa. Os testes de catálogo e migração de H1.3 passaram localmente e no [PR #1](https://github.com/RicardoOliver/ai-software-factory/pull/1). Falta reproduzir a tarefa no Copilot. H1.4 passou nos testes locais de cancelamento, prazo e retomada da auditoria de prompts. H1.5 é a próxima frente de implementação.

| Ordem | Entrega e dependência | Aceite para avançar | Contenção ou recuperação |
|---|---|---|---|
| H1.1 | Fechar atribuição de privilégios na API de referência | Sem administrador implícito, cadastro só cria usuário, 401/403/200 testados, identidade obsoleta rejeitada, instalação limpa e build | Suspender tráfego diante de falha. Nunca restaurar credencial fixa. |
| H1.2 | Tornar a política de dependências confiável após lock | ENOLOCK, timeout e JSON inválido falham em testes de contrato. Auditorias reais e fixtures separadas. CI obrigatório verificado. | Bloquear release sem evidência. |
| H1.3 | Reconciliar 23 perfis, prompts e 50 templates | Mapa de migração revisado, nenhum placeholder ativo, aliases históricos documentados, 23 contratos no CI e uma tarefa reproduzida no cliente | Preservar mapa anterior e desativar adaptador incompatível. |
| H1.4 | Coordenador local de uma missão sem escrita externa | Plano, aceite congelado, autorização, timeout, cancelamento e resultado retomável após interrupção | Revogar concessão e descartar sandbox. |
| H1.5 | Persistência isolada e verificador independente | Concorrência, restauração, separação por organização e rastreio requisito → teste → revisão demonstrados | Restaurar cópia verificada, interromper fila. |
| H1.6 | Piloto operacional | Painel com proveniência e lacunas, orçamento, SLO medidos, revisão humana, simulação de incidente e rollback validados | Reverter canário e congelar autonomia. |

As trilhas da API e do catálogo podem evoluir separadamente. A API é referência de controle, sem obrigação de virar o plano de controle da fábrica. Produção depende de todas as evidências e de uma decisão humana.

## Horizontes

| Janela | Hipótese e entrega | Evidência de saída |
|---|---|---|
| 2027–2028 · Fundação | H1.1–6, segurança, agentes funcionais e governança | Reexecutar missão em runner limpo e recuperar interrupção sem duplicar efeitos. |
| 2029–2030 · Inteligência operacional | Após histórico confiável, memória com expiração, propostas de agentes, gateway, previsão e recuperação supervisionada | Dois adaptadores passam pelo mesmo contrato, isolamento comprovado, previsão comparada com baseline temporal, rollback ensaiado. |
| 2031–2033 · Adaptação | Intenção estruturada, revisão independente, gêmeo de dependências e comparação arquitetural | Desvio simulado versus observado publicado e decisão reproduzível, com alternativa descartada registrada. |
| 2034–2036 · Ecossistema | Registro assinado, interoperabilidade, laboratório segregado e hardware alternativo quando viável | Revogação e compatibilidade testadas entre implementações independentes, custo por resultado verificado. |
| 2037–2040 · Evolução | Raciocínio híbrido, novos runtimes e autonomia supervisionada conforme evidência | Troca e reversão de provedor sem perda de trilha, permissão ou qualidade. Auditoria independente antes de ampliar autonomia. |

Revisar trimestralmente riscos e radar. Interromper iniciativas sem hipótese falsificável, responsável ou limite de gasto. Verticalização e ofertas comerciais ficam condicionadas a demanda validada e análise regulatória.
