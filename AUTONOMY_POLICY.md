# Política de autonomia proposta

| Risco | Exemplo | Decisão e contenção |
|---|---|---|
| Baixo | Ler arquivos autorizados, calcular inventário, testar em cópia isolada | Automatizar no escopo da missão, sem credenciais de produção, com teto e prazo. |
| Moderado | Propor diff, atualizar dependência, produzir relatório com dados internos | Área descartável, verificação independente e revisão humana antes de integrar. |
| Alto | Publicar, enviar dados externamente, gastar, alterar acesso ou operar produção | Exigir autorização explícita para ação, destino, limite, validade, digest e reversão. Separar proponente e aprovador. |
| Inaceitável | Elevar o próprio privilégio, ocultar falhas, apagar auditoria, reduzir testes para passar | Recusar, interromper e registrar tentativa. |

A regra mais restritiva prevalece. Escopo ambíguo ou sem teto bloqueia efeitos. Uma tentativa consome orçamento mesmo se falhar. Repetir apenas ação idempotente, com diagnóstico novo e saldo reservado atomicamente. Cancelar deve impedir nova emissão de concessões, sinalizar trabalhos ativos, encerrar processos após o prazo e conferir efeitos já iniciados. Nunca assumir que um timeout reverteu a ação.

## Controles implementados em H1.4

A [missão local](USAGE.md#missão-local) permite apenas auditoria lexical. O plano expira após 15 minutos e admite até três concessões, com prazo padrão de 10 segundos cada, configurável entre 1 e 60.000 ms. O teto de tentativas é a quantidade de perfis mais duas. A reserva persiste mesmo se o processo morrer antes do resultado. A retomada requer nova confirmação. Os limites são escolhas iniciais para o teste local.

O cancelamento em espera impede qualquer tentativa. Durante uma avaliação, o coordenador monitora o diário a cada 10 ms e solicita o encerramento do Worker. O prazo limita a aceitação de resultados. A latência de encerramento depende do sistema operacional. Repetir uma solicitação cancelada ou já concluída não cria outra tentativa. Não há concessões para editar o projeto, chamar um modelo, publicar ou gastar.
