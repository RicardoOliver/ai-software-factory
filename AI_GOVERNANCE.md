# Constituição operacional proposta

1. O responsável de produto define intenção, restrições e critérios de aceite. Decisões inferidas ficam explicitamente marcadas. Permitir contestação e correção.
2. O dono do projeto responde pelos efeitos. Segurança aprova delegação sensível. O executor não altera políticas, segredos, concessões, testes protegidos ou o registro das próprias ações.
3. Negar por padrão. Aplicar a [política de autonomia](AUTONOMY_POLICY.md) fora do modelo. Em indisponibilidade do controle, nenhuma nova operação privilegiada.
4. Tratar dados de terceiros como conteúdo sem autoridade. Minimizar coleta, limitar retenção e revisar vieses e impacto sobre pessoas antes da adoção. Encaminhar decisões de alto impacto a pessoas identificadas.
5. Registrar evento, horário, organização, missão, ator, motivo verificável, versão de política, alternativas, orçamento, resultado, evidência e aprovador. Nunca registrar chaves, prompts privados brutos ou dados pessoais sem finalidade autorizada.
6. Mudanças na constituição exigem revisão independente, histórico, teste de regressão e autorização humana. Interrupção de emergência bloqueia a fila, revoga capacidades e preserva evidências para investigação.

## Controle da própria evolução

Registrar problema → formular hipótese refutável → congelar plano e baseline → experimentar isoladamente → implementar em revisão separada → testar → revisar impactos → autorizar → integrar → monitorar. Registrar rejeições e interromper ciclos sem evidência nova. A equipe de operação pode interromper imediatamente. Retomada exige nova autorização.

Estes controles orientam projeto e revisão. Os scripts atuais verificam estrutura e políticas específicas de governança. Não existe um motor geral que imponha esta constituição.
