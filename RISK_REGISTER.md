# Registro de riscos

Classificação qualitativa por impacto potencial e exposição no uso pretendido. Responsáveis por função são propostas de atribuição. Reavaliar após mudança de dependência, incidente ou nova capacidade.

| ID | Risco e prioridade | Estado e evidência | Responsável e condição de encerramento |
|---|---|---|---|
| R1 | Privilégio indevido · crítica | Mitigado localmente. Testes de cadastro, acesso, troca de papel e reinício em H1.1 | Segurança, verificar migração de clientes, chaves e sessões em cada ambiente. |
| R2 | Perda de conta, corrida de cadastro e divergência entre réplicas · alta | Aberto. Array local e verificação de duplicidade anterior ao hash assíncrono | Backend, restrição única transacional, teste concorrente e restauração. |
| R3 | Falsa aprovação de auditoria · alta | Mitigado localmente. H1.2 bloqueia ENOLOCK, timeout, saída inconsistente e ausência de serviço validado | Plataforma, verificar o bloqueio após execução no CI e tratar R11. |
| R4 | Cadeia de suprimentos · média | Aberto para desenvolvimento. Swagger sem alertas no recorte de produção, 18 entradas moderadas na árvore completa, ver [medição](BENCHMARKS.md) | Backend, reavaliar Jest, glob e minimatch com teste de compatibilidade e cobertura. |
| R5 | Confundir perfis com execução comprovada · alta | Mitigado em parte. O catálogo recusa templates genéricos e a prévia local só monta a solicitação | Produto, executar o caso de cadastro de [USAGE](USAGE.md) no editor e registrar o resultado. |
| R6 | Instrução externa com acesso a ferramenta ou dados · alta | Contenção parcial. A tarefa local só pontua texto. O Worker não isola código hostil | Segurança, provar isolamento, escopo, recusa e cancelamento em teste. |
| R7 | Decidir com histórico desatualizado · média | Aberto. Arquivos JSONL no Git e snapshot do dashboard | Operações, restaurar série em runner limpo e alertar sobre lacunas. |
| R8 | Gastos, loops e execução duplicada · alta | Contenção parcial. H1.4 limita tentativas, prazo e concessões e preserva resultados. Sem orçamento financeiro ou histórico distribuído | Plataforma, testar reserva, idempotência e interrupção antes de ligar provedores. |
| R9 | Vazamento de dados em telemetria · alta | Aberto. Serializador de requisição inclui URL | Privacidade, validar redação, acesso, expiração e exclusão com dados sintéticos. |
| R10 | Entrega sem recuperação · alta | Aberto. Sem ensaio de deploy ou reversão | Operações, comprovar canário, rollback, restauração e SLO antes de produção. |
| R11 | Integração sem gate obrigatório · alta | Aberto. GitHub indicou `main` desprotegida e nenhum check exigido | Administração do repositório, após execução remota exigir os jobs de backend e governança com aprovação explícita. |
| R12 | Perda ou adulteração do diário de missão · alta | Aberto. Recuperação de processo validada localmente. Sem defesa contra reescrita pelo próprio usuário ou perda do host | Plataforma, testar isolamento, restauração e verificação independente em H1.5. |

Risco crítico ou alto sem contenção bloqueia a operação afetada. A aprovação de uma política de severidade de pacotes não encerra os demais riscos.
