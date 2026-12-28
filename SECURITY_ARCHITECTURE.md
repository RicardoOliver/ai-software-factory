# Fronteiras de segurança

## API de referência após H1.1

| Fronteira | Controle local | Limite |
|---|---|---|
| Entrada → cadastro | Zod estrito, serviço atribui perfil comum, bcrypt para senha | Sem identidade federada, sem garantia transacional de e-mail único. |
| JWT → sessão | HS256, expiração obrigatória, ID UUID, e-mail e papel conferidos na conta atual | Sem revogação individual ou rotação automatizada. Mudança de perfil invalida a sessão enquanto houver divergência. |
| Sessão → estatística | Middleware de autorização exige admin, sem seed padrão | A fixture administrativa só existe no teste. Provisionamento real requer desenho e aprovação. |
| Processo → segredo | Chave obrigatória, exemplo sem valor, CI gera chave efêmera | Tamanho e entropia não são garantidos pelo aplicativo. Restringir e rotacionar no cofre do ambiente. |

Em migração, retirar versões antigas de serviço, invalidar sessões legadas e substituir qualquer segredo compartilhado com exemplos. Recriar apenas contas verificadas. O repositório é volátil. Em incidente, interromper acesso, preservar evidências minimizadas, trocar segredos afetados e revalidar 401, 403 e acesso legítimo antes de reabrir.

## Coordenador H1.4

Escopo de confiança restrito a uma pessoa, um host, checkout confiável e sistema de arquivos local que suporte hard links. O coordenador escreve somente em `.factory-missions/`, com diretórios novos em modo 0700 e arquivos em 0600. O Worker recebe um ambiente vazio e dados selecionados. Seu código é fixo. Workers compartilham o processo e não fornecem sandbox contra código hostil.

A confirmação do digest evita execução acidental de outra revisão. O diário não autentica a identidade do operador nem resiste a quem possa reescrever a cadeia inteira. O PID pode ser reutilizado e bloquear a retomada. O relógio local precisa ser confiável. A recuperação testada cobre queda de processo. Queda de energia, perda de disco, isolamento entre organizações, expurgo e verificação independente continuam em aberto. Em suspeita de alteração, interrompa o uso e preserve o diário para análise.

## Próximos controles propostos

- Identidade verificável por trabalho e organização. Credenciais de curta duração, TLS, concessão vinculada a recurso e política. Separar runner de contribuição externa do publicador de artefatos.
- Executar dados e código de origem não confiável em sandbox sem acesso ao host, rede ou segredos por padrão. Validar parâmetros de ferramentas por esquema e destino fora do modelo. README, issues e saídas de ferramentas não concedem autoridade.
- Redigir identificadores, consultas e segredos antes de logs, cache ou envio ao provedor. Revisar saída com dados sintéticos e testes de separação por projeto. Bloquear se houver incerteza sobre a classificação.
- Instalação por lock, auditorias de build e runtime, ações de CI fixadas por digest, SBOM SPDX ou CycloneDX, proveniência e verificação da assinatura antes de instalar. Recusar artefato ausente, revogado ou incompatível. H1.1 incluiu o lock. H1.2 validou auditorias localmente e configurou o CI. Assinatura, SBOM e execução remota permanecem pendentes.
- Aplicar a [política de autonomia](AUTONOMY_POLICY.md) e testar revogação, negação de ferramenta indevida e interrupção. Inventariar criptografia conforme [plano de transição](QUANTUM_READINESS.md).
