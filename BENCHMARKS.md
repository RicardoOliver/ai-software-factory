# Baselines e reprodução

Linux, Node 24.22.3, npm 11.19.1. Base `c151800` com dependências instaladas no ambiente. H1.1 em diretório novo com lock resolvido no cache local e `npm ci --offline --no-audit --no-fund`. O recorte é local e pontual, sem amostragem de produção.

| Evidência | Base | H1.1 |
|---|---:|---:|
| Build TypeScript | passou | passou |
| Suítes Jest aprovadas | 2/2 | 2/2 |
| Casos aprovados | 8/8 | 13/13 |
| Instruções cobertas | 98/114 (85,96%) | 106/123 (86,17%) |
| Ramos cobertos | 20/30 (66,66%) | 27/36 (75%) |
| Funções cobertas | 22/23 (95,65%) | 23/24 (95,83%) |
| Linhas cobertas | 91/107 (85,04%) | 98/115 (85,21%) |
| Padrões lexicais por prompt | 23/23 | 23/23 |
| Auditoria npm de runtime | ENOLOCK em cópia limpa | 3 entradas moderadas, 0 altas, 0 críticas |

Cobertura de `backend-api/jest.config.cjs` limitada a serviços, controllers, middleware e erros. Os denominadores mudaram. Não extrapolar para a aplicação inteira. O npm registrou `glob`, `minimatch` e `swagger-jsdoc` na cadeia do Swagger. São entradas relacionadas. O comando direto retornou 1. A política de `main` usa limite crítico e passou. Uma correção sugerida para `swagger-jsdoc` sairia da faixa declarada. Avaliar compatibilidade antes de alterar. Não houve auditoria completa de ferramentas de desenvolvimento.

## H1.2 • nova medição local

| Medida | Resultado |
|---|---|
| Auditoria de produção antes → depois | 3 entradas moderadas → 0, npm retornou 0 após remover `swagger-jsdoc` e seus tipos |
| Árvore incluindo desenvolvimento antes → depois | 19 → 18 entradas moderadas, sem altas ou críticas. O comando padrão retornou 1, com limite crítico retornou 0. |
| Instalação e aplicação | `npm ci` limpo, build aprovado, 16/16 testes em 3 suítes. Mesma cobertura instrumentada de H1.1. |
| Contrato OpenAPI | Igualdade estrutural entre o objeto anterior e o JSON carregado do build. Swagger UI e rotas testados. |
| Contratos de auditoria | 22/22 em Linux com Node 20.20.2 e 24.22.3, incluindo subprocesso local interrompido após 100 ms no teste. Limite normal de 60 s. |
| Auditoria real de main | npm no backend, dois domínios de exemplo com pnpm e Yarn Classic, raiz opcional sem lock ignorada. |
| Políticas e relatórios | Testes de capacidade, resolução, exportação HTTP, smoke, 23/23 prompts lexicais e sincronização do painel aprovados localmente. |

Os 18 registros remanescentes incluem dependências relacionadas na cadeia de testes. Não significam 18 falhas independentes. Um `npm audit fix --package-lock-only` em cópia descartável ainda reportou 10 entradas e alterou milhares de linhas. Essa resolução experimental não foi incorporada.

## H1.3 • catálogo local

| Evidência | Resultado |
|---|---|
| Definições, agentes, prompts e casos lexicais | 23 de cada, com paridade integral. Os 23 casos agora fazem parte dos dois workflows. |
| Migração | 50/50 nomes resolvidos. Comparação byte a byte dos arquivos arquivados com `c151800` aprovada. |
| Metadados | 46 cabeçalhos YAML lidos com PyYAML em verificação adicional. 14 agentes de leitura e busca e 9 com edição adicional. |
| Contratos do catálogo | 38/38 com Node 20.20.2 e 24.22.3 em Linux. Inclui geração repetida, compatibilidade, campos obrigatórios, permissões, placeholders e casos ausentes. |
| Regressão | Seis verificações da governança aprovadas, 62 arquivos no verificador de links. 22 testes do auditor, políticas, exportação HTTP, sincronização, build e 16 testes da API aprovados. |

A [tarefa de cadastro](USAGE.md) foi preparada no cliente local com `backend` e `05-backend-engineer`. Os JSONs foram idênticos. A prévia não invoca um modelo. Para homologação no VS Code, confirmar a descoberta de `/backend`, o agente selecionado e as ferramentas exibidas. Enviar a mesma tarefa sem edição. Comparar as evidências de 400 e 403 com `backend-api/tests/auth.routes.spec.ts` e conferir que o workspace permaneceu intacto. Registrar versão do editor, extensão, modelo e resultado autorizado. Esta homologação continua pendente.

## H1.4 • missão local

Em Linux, `node --test tools/mission/tests.mjs tools/governance/tests-agent-catalog.mjs tools/governance/tests-audit-contract.mjs` passou em Node 20.20.2 e 24.22.3. Cada execução teve 79 aprovações, zero falhas e zero casos ignorados. Foram 19 casos da missão, 38 do catálogo e 22 da auditoria.

| Ensaio | Observação |
|---|---|
| [CLI](USAGE.md#missão-local) com `plan all` e `run` | 1 concessão, 23 tentativas, 23 aprovações, revisão 47. O prompt backend atingiu 78% com mínimo de 56% e security-auditor atingiu 83% com mínimo de 50%. |
| Interrupção com SIGKILL depois do primeiro resultado | Aprovação anterior recusada. Retomada concluiu dois perfis em duas tentativas totais e duas concessões. |
| SIGKILL depois de reservar, antes do resultado | Três tentativas em um plano de um perfil esgotaram o orçamento. Nenhum resultado aceito. |
| Cancelamento e prazo | Cancelamento em espera manteve zero tentativas. SIGTERM durante execução cancelou a missão. Prazo de 1 ms impediu o aceite de resultados tardios. |
| Aceite negativo em cópia temporária | Termo ausente obteve 0% e estado `rejected`. Troca de avaliador após planejar bloqueou a concessão. |

A pontuação mede presença de termos. Os casos de falha usam cópias temporárias. O diário de cada missão fica somente no host local. A execução remota dos workflows permanece pendente.

## Como medir

Em cópia descartável da revisão, para preservar relatórios existentes, com pnpm 10.10.0 e Yarn 1.22.19 no PATH. A base anterior ao lock exige `npm install` no lugar de `npm ci` e não garante resolução idêntica. Os comandos de auditoria consultam registros de pacotes e podem retornar resultados novos.

```bash
set -e
node tools/governance/run-governance.mjs
node --test tools/mission/tests.mjs
node tools/governance/eval-prompts.mjs
for f in tools/governance/tests-*.mjs; do node "$f"; done
GITHUB_REF_NAME=main node tools/governance/run-dependency-audit.mjs
cd backend-api
npm ci --no-audit --no-fund
export JWT_SECRET="$(openssl rand -base64 32)"
npm run build
npm test -- --runInBand --coverage --coverageDirectory=dist/coverage --coverageReporters=text-summary
npm audit --omit=dev --package-lock-only
npm audit --include=dev --package-lock-only
```

Para conferir o contrato, iniciar `npm start` na pasta da API. Esperar HTTP 200 com `status=ok` em `/health` e Swagger UI em `/docs/`. O cadastro documentado em `src/docs/openapi.json` deve aceitar apenas os três campos de identidade. A verificação local adicional usou `createApp().listen(0, '127.0.0.1')` do build com NODE_ENV de produção e examinou o schema gerado. A validação de configuração rejeitou chave vazia e composta apenas de espaços.

## Indicadores ainda sem amostra

Separar coortes por projeto, versão, janela e classe de risco. Mostrar contagem, períodos sem dados, exclusões e incerteza. Coletar baseline representativo antes de fixar metas.

| Fonte planejada | Indicadores e cálculo |
|---|---|
| Eventos de missão | Aceites independentes / missões iniciadas na coorte, falhas por tentativa e agente, canceladas e em andamento separadas. Decisões confirmadas / decisões revisadas. |
| CI e defeitos | Violações por mudança, cobertura com denominador, mutantes mortos / válidos, defeitos descobertos após release / total atribuído à release. |
| Git, deploy e incidentes | DORA: deploys por período, tempo do commit ao deploy, fração de mudanças com falha e tempo até recuperar deploy falho. Registrar também retrabalho de deploy. |
| Serviço | Requisições válidas atendidas / elegíveis, latências p50/p95/p99, MTTD do início até detectar, MTTR da detecção até restaurar e fração de restaurações verificadas. |
| Previsão | Brier score médio para eventos binários, erro absoluto para custos, calibração por janela e deriva de dados. |
| Recursos | [Custo](COST_OPTIMIZATION.md), tokens e energia por operação e por aceite independente. |
| Pessoas e arquitetura | Distribuição de satisfação e taxa de resposta, retrabalho e [maturidade por capacidade](MATURITY_MATRIX.md) com evidências. |
