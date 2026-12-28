# Backlog de inovação

Ordem de aprendizado após as correções obrigatórias do [roadmap](ROADMAP.md). Cada linha exige dados autorizados, responsável, limite financeiro e de tempo antes do ensaio. Usar cópia isolada e desativar envio externo por padrão.

| ID | Hipótese e dependência | Comparação e motivo para interromper |
|---|---|---|
| E02 | Um perfil portável preserva o aceite entre editor e executor local. Depende de H1.3 | Mesma tarefa de API e verificador, observar permissões e retrabalho. Rejeitar ampliação de acesso. |
| E03 | Planejamento a partir de intenção reduz ambiguidades. Depende de critérios humanos | Comparar requisito, regras, domínio, ADR, API, backlog, código, testes e docs com controle manual. Rejeitar requisitos inventados. |
| E04 | Roteamento entre modelo local e remoto reduz custo por aceite | Usar tarefas retidas por modalidade, controlar contexto, latência e privacidade. Interromper em vazamento ou queda de qualidade. |
| E05 | Recuperação supervisionada reduz tempo de restauração | Falha de configuração induzida em laboratório, controle manual e verificador externo. Interromper em segunda falha sem diagnóstico novo. |
| E06 | Histórico permite antecipar regressões | Separação temporal, comparar frequência por componente e modelo candidato. Publicar amostra, calibração, Brier score, deriva e incerteza. Suspender se pior que referência. |
| E07 | Gêmeo do serviço antecipa saturação e migrações | Mapear dependências, fluxos, contratos, infraestrutura, regras, segurança, demanda e custos. Validar erro contra carga observada fora da calibração. |
| E08 | Outra arquitetura atende melhor ao limite medido | Comparar com atual em desempenho, risco, custo, escala, manutenção, complexidade, energia, compatibilidade e experiência. Manter atual sem ganho demonstrado. |
| E09 | Revisão independente reduz falhas comuns | Comparar revisor único, pares da mesma família e revisores diversos com aceites ocultos. Medir correlação de falhas e custo. |

## Cenários para o simulador futuro

Horizontes relativos a uma data-base registrada em cada ensaio, independentes do término do roadmap. Variar preço, volume, oferta de modelos, migração de linguagens, hardware, regulação, competências e transição criptográfica. São hipóteses qualitativas, sem previsão numérica.

| Cenário | +5 anos | +10 anos | +15 anos |
|---|---|---|---|
| Conservador | Custo estável e regras de residência mais rígidas | Hardware heterogêneo, migração lenta | Autonomia limitada, manter via manual |
| Moderado | Modelos especializados reduzem parte dos custos | Novas linguagens e formatos exigem adaptadores | Transporte e assinaturas evoluem com coexistência de versões |
| Otimista | Inferência local mais barata | Aceleradores e protocolos interoperáveis | Automação amplia revisão de projetos com supervisão humana |

Manter carga de controle, variar um fator por vez e depois combinações. Publicar intervalos de custo, capacidade, esforço de requalificação e risco de incompatibilidade. Recusar extrapolação fora do domínio calibrado. Nenhuma troca automática.
