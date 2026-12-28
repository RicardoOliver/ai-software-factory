# Registro de experimentos e verificações

## E01 · Regressão de identidade · executado localmente

Pergunta: é possível eliminar o administrador embutido sem perder o teste positivo de autorização? Controle histórico em `c151800` com oito testes. Intervenção H1.1 com repositório injetado, conta efêmera apenas no teste, papel definido no serviço e confirmação da sessão.

Critério: permitir acesso com conta administrativa preparada no teste, negar ao usuário comum e recusar sessão ausente, divergente ou de outra instância. Reproduzir com o procedimento de [benchmarks](BENCHMARKS.md). Resultado observado: 13 testes aprovados, incluindo cadastro sem efeito parcial e acesso administrativo legítimo. Inspeção HTTP adicional da aplicação compilada em loopback confirmou saúde e documentação.

Decisão: manter a correção para revisão. Trata-se de regressão funcional local com mudança da suíte. Não permite inferir qualidade de IA, redução de incidentes, desempenho ou segurança de produção. Sem envio ou implantação. O teste foi realizado pelo próprio executor da mudança. Revisão independente pendente.

## Próximos ensaios

E02–E09 no [backlog](INNOVATION_BACKLOG.md) ainda não executados. Antes do início, registrar hipótese, responsável, fonte e versão dos dados, base Git, ambiente, sementes, controle, critérios fixos, orçamento, condição de parada e descarte. Depois, anexar medidas brutas sanitizadas, falhas, limites, custo, replicação independente e parecer técnico, econômico e de segurança. Resultado negativo permanece no registro. Promoção depende de aprovação separada.
