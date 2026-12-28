# Ciclo de vida de agentes • desenho

| Estado | Entrada e ação permitida | Saída verificável |
|---|---|---|
| Proposto | Uma tarefa sem capacidade adequada gera uma proposta sem ferramentas | Responsável compara domínio, contratos, permissões e exemplos com o [registro](AGENT_REGISTRY.md). Reutilizar perfil equivalente. |
| Em avaliação | Perfil distinto e patrocinador identificado | Testes positivos e negativos, injeção de instruções em dados sintéticos, orçamento e isolamento. Falha retorna a quarentena. |
| Aprovado | Parecer técnico e de segurança conforme risco | Concessão por missão, prazo e versão, sem autopromoção. |
| Piloto | Execução isolada em conjunto comum de tarefas | Comparação cega com perfil anterior, custo e incidentes por missão. |
| Ativo | Autorização humana de publicação | Revisão periódica e suspensão por incidente, expiração ou regressão. |
| Suspenso ou substituído | Bloquear novas concessões e revogar as existentes | Migrar referências com aliases versionados, preservar evidências e retirar acesso. |

Para consolidar dois perfis, testar a união das tarefas sem unir automaticamente privilégios. Manter rollback para a última versão aprovada e segura. Se o substituto não cumprir o contrato, pausar o fluxo. A criação dinâmica só produz propostas. O executor e esses estados ainda são planejamento.
