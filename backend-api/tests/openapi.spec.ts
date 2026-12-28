import request from 'supertest'

import { createApp } from '../src/app'
import { swaggerSpec } from '../src/docs/swagger'

describe('Contrato OpenAPI da API de referência', () => {
  const client = request(createApp())

  it('publica a interface com as quatro operações da especificação', async () => {
    await client.get('/docs/').expect(200, /Swagger UI/)
    const { text } = await client.get('/docs/swagger-ui-init.js').expect(200)
    for (const path of Object.keys(swaggerSpec.paths)) {
      expect(text).toContain(path)
    }
  })

  it('documenta os campos de cadastro e rejeita o envio de perfil', async () => {
    const path = '/api/v1/auth/register'
    const { requestBody, responses } = swaggerSpec.paths[path].post
    const { schema } = requestBody.content['application/json']
    expect(schema.additionalProperties).toBe(false)
    expect(Object.keys(schema.properties).sort()).toEqual(['email', 'name', 'password'])
    expect(schema.required.slice().sort()).toEqual(['email', 'name', 'password'])
    const registration = { name: 'Teste', email: 'teste@example.com', password: 'Senha@123' }
    expect(responses[400]).toBeDefined()
    await client.post(path).send({ ...registration, role: 'admin' }).expect(400)
    expect(responses[201]).toBeDefined()
    await client.post(path).send(registration).expect(201)
  })

  it('preserva o login e os contratos das rotas protegidas', async () => {
    expect(swaggerSpec.paths['/api/v1/auth/login'].post.responses[401]).toBeDefined()
    for (const path of ['/api/v1/usuarios/me', '/api/v1/usuarios/admin/stats'] as const) {
      const { security, responses } = swaggerSpec.paths[path].get
      expect(security).toEqual([{ bearerAuth: [] }])
      expect(responses[401]).toBeDefined()
      await client.get(path).expect(401)
    }
  })
})
