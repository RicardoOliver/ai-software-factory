# AI Software Factory • Vision 2040

## Missão

Permitir que uma equipe transforme uma intenção de negócio em uma alteração pequena, revisável e recuperável, mesmo quando muda de ferramenta, modelo ou infraestrutura. A unidade de entrega será a missão com critérios de aceite, custo, evidências e uma pessoa responsável. Uma sugestão textual só vira resultado após verificação.

O [estado atual](IMPLEMENTATION_STATUS.md) delimita o que já funciona. A [matriz](MATURITY_MATRIX.md) mede a distância para produção. Os cinco horizontes do [roadmap](ROADMAP.md) são hipóteses de investimento.

## Primeiro caso de uso proposto

Uma equipe pede que só operadores autorizados consultem estatísticas. O planejador registra quem autorizaria o operador como dúvida aberta. Um perfil propõe o contrato, outro revisa o impacto. O executor isolado produz o diff e o verificador testa acesso negado e permitido. Uma pessoa decide sobre integração. A correção manual de referência deste incremento fornece um caso para comparação futura, sem atribuição de autoria a um agente.

## Diferenciação a verificar

Referências de produto para diligência. Não houve levantamento de versões, preços ou disponibilidade em tempo real. Os limites abaixo são perguntas para o piloto, sem alegar ausência de recursos nos concorrentes.

| Referência pública | Capacidade de referência | Questão de interoperabilidade |
|---|---|---|
| [VS Code e agentes personalizados](https://code.visualstudio.com/docs/copilot/customization/custom-agents) | Perfis e seleção de ferramentas no editor | As permissões continuam restritas quando o mesmo perfil sai do editor? |
| [GitHub Actions](https://docs.github.com/en/actions) | Workflows e artefatos de CI | Um verificador externo consegue reconstruir requisito, revisão e custo a partir do artefato? |
| [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) | Grafos com estado e interrupções | É possível retomar uma missão em outro executor sem repetir efeitos? |

Hipótese competitiva: transferir um pacote verificável entre editor, CI e executor local reduz o trabalho de revisão. Medir tempo, rejeições e retrabalho em tarefas equivalentes. Barreiras incluem formatos incompatíveis de ferramenta, custo de ambientes isolados e direitos de uso dos dados. A vantagem dependerá de testes portáveis e histórico confiável.

## Guia de decisões

- [Arquitetura](ARCHITECTURE.md), [registro](AGENT_REGISTRY.md) e [ciclo dos agentes](AGENT_LIFECYCLE.md) definem fronteiras.
- [Governança](AI_GOVERNANCE.md), [autonomia](AUTONOMY_POLICY.md), [segurança](SECURITY_ARCHITECTURE.md), [criptoagilidade](QUANTUM_READINESS.md) e [riscos](RISK_REGISTER.md) delimitam permissões.
- [Qualidade](QUALITY_STRATEGY.md), [benchmarks](BENCHMARKS.md) e [custos](COST_OPTIMIZATION.md) especificam a evidência requerida.
- [Radar](TECHNOLOGY_RADAR.md), [backlog](INNOVATION_BACKLOG.md), [experimentos](EXPERIMENT_REGISTRY.md) e [mudanças](CHANGELOG.md) separam pesquisa de entregas.
