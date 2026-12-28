# Backend API

API REST em Node.js + Express + TypeScript com:

- Validacao de input com Zod
- Autenticacao e autorizacao via JWT
- Logs estruturados com Pino
- Tratamento padronizado de erros
- Documentacao OpenAPI em `/docs`
- Testes unitarios e de integracao com Jest + Supertest

## Executar localmente

### 1. Instalar dependências

```bash
npm ci
```

### 2. Configurar ambiente

A API lê o ambiente do processo. Copiar `.env.example` sozinho não carrega variáveis. Para desenvolvimento e testes locais, gere uma chave temporária na mesma sessão Bash antes de executar os comandos abaixo.

```bash
export JWT_SECRET="$(openssl rand -base64 32)"
```

Em ambiente compartilhado, injete uma chave própria pelo gerenciador de segredos. Nunca reutilize valores de exemplo. A chave é obrigatória em todos os ambientes.

**Variáveis opcionais**:

- `NODE_ENV` — `development` | `production` (default: `development`)
- `PORT` — Porta do servidor (default: `3000`)
- `JWT_EXPIRES_IN` — Expiração do token (default: `15m`)
- `CORS_ORIGIN` — Origens CORS permitidas (default: `http://localhost:3000`)

Veja `.env.example` para documentação completa.

### 3. Rodar em desenvolvimento

```bash
npm run dev
```

### 4. Abrir documentação

Abra: **http://localhost:3000/docs** (Swagger UI com OpenAPI)

### Contrato OpenAPI

A interface Swagger usa `src/docs/openapi.json`, incluído no build pelo TypeScript. Atualize o contrato e `tests/openapi.spec.ts` junto com as rotas. A aplicação não precisa dos fontes TypeScript para servir a documentação.

Para separar a árvore de produção da árvore completa, execute `npm audit --omit=dev --package-lock-only` e `npm audit --include=dev --package-lock-only`. A segunda inclui a primeira, portanto não some os resultados.

## Endpoints

- `GET /health`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/usuarios/me` (JWT)
- `GET /api/v1/usuarios/admin/stats` (JWT + role admin)

## Testes

```bash
npm test
npm test -- --coverage --coverageDirectory=dist/coverage
```

## 🔐 Segurança

### Variáveis Críticas Sem Fallback

Algumas variáveis **não possuem fallback** e **exigem configuração explícita** — isso é intencional para evitar vulnerabilidades silenciosas:

- **`JWT_SECRET`** — Obrigatório. Se não configurar, a aplicação não inicia.
  - ❌ Nunca use valor padrão em produção
  - ✅ Gere com: `openssl rand -base64 32`
  - ✅ Armazene em secret manager (AWS Secrets, Azure Key Vault, etc.)

### Checklist de Segurança para Produção

- [ ] `JWT_SECRET` configurado com valor aleatório forte (min 32 caracteres)
- [ ] `NODE_ENV=production` configurado
- [ ] `CORS_ORIGIN` restringido ao seu domínio (não `*`)
- [ ] HTTPS ativado (configuração do reverse proxy)
- [ ] Rate limiting implementado (considerar middleware adicional)
- [ ] Logs auditados e armazenados de forma segura
- [ ] Senhas não logadas (Pino configura isso automaticamente)
- [ ] Testes de segurança rodados (`npm test`)

## Contrato de identidade

O cadastro público recebe somente `name`, `email` e `password`. Qualquer campo extra, inclusive `role`, retorna 400. O serviço atribui `user`. O ID é uma string UUID opaca. A autenticação exige JWT HS256 válido com expiração e conta correspondente no repositório atual. Sessão inválida retorna 401 e usuário comum em rota administrativa recebe 403.

A instância inicia vazia. A única conta administrativa dos testes é uma fixture injetada em `createApp`. Não existe provisionamento administrativo para a aplicação em execução. Reiniciar apaga usuários e invalida as sessões. Não implante este exemplo em produção. Ao migrar, descarte sessões e chaves antigas, remova `role` dos clientes e trate o ID como string.
