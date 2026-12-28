# Arquitetura da fábrica

## Hoje

O Copilot pode consumir arquivos do workspace. Scripts Node leem o catálogo e produzem relatórios locais ou em Actions. A API Express é independente. Rotas validam entradas, controllers delegam ao serviço e o repositório armazena contas em memória. A API não executa agentes. O exportador de governança tem contrato próprio, descrito em [governança](knowledge/governance-architecture.md).

### Coordenador local H1.4

A [CLI](USAGE.md#missão-local) permite uma operação de leitura, `audit-prompts`. `plan.mjs` resolve os perfis e congela a ordem, a política, os limites, os hashes dos arquivos gerados, padrões e avaliador. `coordinator.mjs` revalida o plano antes de conceder execução. Cada tentativa reserva uma unidade antes de iniciar um Worker com o texto do prompt e os termos. O cálculo usa o mesmo módulo de pontuação da governança. O aceite de todos os perfis determina o resultado final.

`journal.mjs` publica cada evento completo com um hard link exclusivo por sequência. Uma gravação concorrente na mesma posição falha. O histórico encadeado permite reconstruir resultados confirmados e detectar alteração acidental. O cancelamento disputa a próxima posição com o executor e bloqueia os registros posteriores. A retomada exige o PID anterior ausente no mesmo host, orçamento e confirmação do novo estado. O diário conserva os resultados parciais. O processo de trabalho é local e confiável. Ver [limitações](SECURITY_ARCHITECTURE.md).

## Arquitetura alvo • proposta

Começar com módulos no mesmo processo e um trabalhador isolado. Distribuir trabalhadores somente após medir filas, latência e necessidade de isolamento. Manter políticas, dados e adaptadores fora do código gerado.

```mermaid
flowchart LR
  H[Pessoa / editor] --> M[Missão e plano]
  M --> P[Política e orçamento]
  P -->|concessão limitada| W[Executor isolado]
  W --> G[Gateway de modelos]
  W --> V[Verificador independente]
  V --> R[Revisão humana]
  R -->|autorização específica| D[Adaptador de entrega]
  M --> E[Eventos e evidências]
  P --> E
  V --> E
  D --> E
  E --> C[Painel por projeto]
```

### Contratos v1 propostos, independentes de linguagem

| Porta | Entrada → saída | Invariante |
|---|---|---|
| Mission.plan | organização, projeto, objetivo, critérios, restrições → requisitos, dúvidas, domínio, contratos, tarefas e dependências | Identificar origem de cada requisito. Dúvida que altera o aceite bloqueia execução. |
| Policy.authorize | ator, missão, hash do plano, ferramenta, recurso, custo máximo → recusa ou concessão expirada em prazo definido | Nova autorização quando escopo, artefato ou política mudam. |
| Model.infer | modalidades, contexto filtrado, classificação de dados, limites → artefato, provedor, revisão, consumo e latência | Sem saída de dados privados para provedor não autorizado, inclusive no fallback. |
| Worker.run | concessão, imagem, revisão Git, limites, chave de idempotência → diff, testes propostos, documentação, logs filtrados | Diretório descartável, efeitos externos negados. |
| Verifier.check | hashes de requisito, diff e suíte imutável → evidência, falhas, riscos e incerteza | Verificador sem acesso de escrita à mudança. |
| Ledger.append | versão esperada, evento, autoria, referências → sequência ou conflito | Deduplicação por projeto e operação, gravação atômica antes de reconhecer sucesso. |
| Release.apply | artefato assinado, aprovação, plano de reversão → versão observada e estado | Reconciliar destino antes de repetir comando com resultado desconhecido. |

Cada mensagem inclui versão de esquema, organização, projeto, missão, correlação e prazo. Validar tipos e campos obrigatórios na fronteira. Rejeitar versão principal desconhecida. Usar referências a objetos com digest em vez de anexar segredos. Testar cada adaptador com o mesmo conjunto de sucesso, timeout, recusa e repetição.

### Núcleo de decisão e execução

`recebida → em esclarecimento → planejada → autorizada → em execução → verificada → em revisão → concluída`. Permitir cancelamento e falha com causa em cada transição. Um plano é um grafo acíclico com orçamento compartilhado. Registrar alternativas, evidências, impacto, decisão pública e revisor. Para revisão cruzada, obter respostas independentes antes do debate, identificar modelos e fontes comuns e exigir testes para resolver conflitos. Escalar divergências sem prova.

O gateway filtra por privacidade, modalidade, contexto, especialidade e disponibilidade. Ordenar elegíveis por qualidade medida na tarefa, custo, consumo e latência. Comparar modelo local, remoto ou especializado sob o mesmo aceite. Cache exato por locatário, política, revisão, dados e modelo. Cache semântico exige medir falsos acertos e proibir reuso de decisões de segurança. Métodos simbólicos, híbridos, edge e hardware experimental entram por adaptadores após qualificação.

### Dados, recuperação e experiência

Separar eventos operacionais, episódios de incidente e índice semântico. Relacionar requisito, decisão, código, teste, defeito e release por IDs. Cada fato tem fonte, proprietário, versão, validade e sucessor. Correção invalida cópias derivadas, remoção alcança índices e caches. Filtrar por organização e projeto antes da busca. Uma lição recuperada é hipótese até nova verificação.

Em falha, preservar evidência, propor causa, reproduzir em isolamento, comparar correção com controle, verificar independentemente e pedir aprovação conforme risco. Observar canário e reverter se piorar. Interromper sem diagnóstico novo ou orçamento. Sem esse ciclo, manter a falha aberta.

O painel deve exibir objetivo em linguagem natural, arquitetura, grafo de tarefas, agentes ativos, versão, custo, tokens, saúde, risco, incidentes, decisões, experimentos e maturidade. Cada valor indica origem, janela e atualização. Mostrar lacunas como desconhecidas. Permitir comparar diffs e alternativas, pausar, cancelar e revisar autorização por teclado, com confirmação do efeito pelo executor.
