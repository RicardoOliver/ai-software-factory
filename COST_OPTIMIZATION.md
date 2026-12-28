# Economia e sustentabilidade • modelo proposto

Ainda não há medição monetária de missão, energia, GPU ou economia. Ausência de registro significa valor desconhecido.

## Unidade de medição

Um evento por tentativa, identificado por organização, projeto, missão, etapa, perfil, versão do modelo, infraestrutura, região, instante, moeda e versão tarifária. Deduplicar por operação. Registrar cache, tokens de entrada e saída, segundos de CPU/GPU, pico de memória, armazenamento, rede, duração e resultado validado. Marcar estimativa, leitura direta ou valor faturado.

- Custo de inferência = soma de unidades por classe × tarifa vigente por unidade. Não somar GPU embutida na tarifa remota novamente.
- Custo por missão = tentativas, inclusive falhas, mais infraestrutura atribuída e revisão humana. Agregar por agente, modelo e projeto com a mesma chave de contabilização.
- Custo por resultado = gasto da coorte dividido por entregas aceitas. Sem entregas, informar gasto e denominador zero. Separar manutenção e retrabalho atribuído a dívida por ticket.
- Economia estimada = custo do controle comparável menos custo observado. ROI estimado = benefício líquido dividido pelo investimento positivo. Declarar hipóteses de prazo, risco, qualidade e custo de migração.
- Energia estimada em kWh = potência média atribuída em watts × horas / 1000. Publicar fonte, faixa de incerteza e cobertura. Tokens isolados não medem energia.

Reservar teto antes de cada tentativa. Cancelar ao esgotar saldo ou prazo. Comparar roteamento, cache e contexto menor com o mesmo conjunto de testes e isolamento. Registrar repetição evitada e falso acerto. Reconciliar estimativa com fatura antes de alegar economia.
