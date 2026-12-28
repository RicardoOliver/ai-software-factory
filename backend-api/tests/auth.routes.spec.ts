import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import request from 'supertest'

import { createApp } from '../src/app'
import { UserRepository } from '../src/repositories/user.repository'

describe('Auth and Users Routes', () => {
  const app = createApp()

  it('deve validar payload inválido no registro', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      name: 'A',
      email: 'email-invalido',
      password: '123',
    })

    expect(response.status).toBe(400)
    expect(response.body.error).toBe('VALIDATION_ERROR')
  })

  it('deve registrar, autenticar e acessar /usuarios/me', async () => {
    const registerResponse = await request(app).post('/api/v1/auth/register').send({
      name: 'Maria',
      email: 'maria@example.com',
      password: 'Senha@123',
    })

    expect(registerResponse.status).toBe(201)

    const token = registerResponse.body.accessToken

    const meResponse = await request(app)
      .get('/api/v1/usuarios/me')
      .set('Authorization', `Bearer ${token}`)

    expect(meResponse.status).toBe(200)
    expect(meResponse.body.email).toBe('maria@example.com')
  })

  it('deve bloquear /usuarios/me sem token', async () => {
    const response = await request(app).get('/api/v1/usuarios/me')

    expect(response.status).toBe(401)
    expect(response.body.error).toBe('UNAUTHORIZED')
  })

  const member = { name: 'Ana', email: 'ana@example.com', password: randomUUID() }
  const stats = '/api/v1/usuarios/admin/stats'

  it.each(['user', 'admin'])('rejeita role=%s no cadastro sem criar a conta', async (role) => {
    const client = request(createApp())
    await client.post('/api/v1/auth/register').send({ ...member, role }).expect(400)
    await client.post('/api/v1/auth/register').send(member).expect(201)
  })

  it('inicia sem contas e não concede acesso administrativo ao primeiro cadastro', async () => {
    const client = request(createApp())
    await client.get(stats).expect(401)
    const { body } = await client.post('/api/v1/auth/register')
      .send({ ...member, email: 'admin@example.com' }).expect(201)
    expect(body.user.role).toBe('user')
    await client.get(stats).set('Authorization', `Bearer ${body.accessToken}`).expect(403)
  })

  it('invalida a sessão anterior mesmo se o e-mail for recadastrado após reinício', async () => {
    const { body } = await request(createApp()).post('/api/v1/auth/register').send(member).expect(201)
    const restarted = request(createApp())
    await restarted.post('/api/v1/auth/register').send(member).expect(201)
    await restarted.get('/api/v1/usuarios/me')
      .set('Authorization', `Bearer ${body.accessToken}`).expect(401)
  })

  it('deve permitir endpoint admin para usuário admin', async () => {
    const users = new UserRepository()
    const password = randomUUID()
    const admin = users.create({
      name: 'Operadora',
      email: 'operadora@example.com',
      passwordHash: await bcrypt.hash(password, 10),
      role: 'admin',
    })
    const app = createApp(users)
    const loginResponse = await request(app).post('/api/v1/auth/login').send({
      email: admin.email,
      password,
    })

    expect(loginResponse.status).toBe(200)

    const response = await request(app)
      .get('/api/v1/usuarios/admin/stats')
      .set('Authorization', `Bearer ${loginResponse.body.accessToken}`)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ totalUsers: 1, adminUsers: 1, regularUsers: 0 })

    admin.role = 'user'
    await request(app).get(stats)
      .set('Authorization', `Bearer ${loginResponse.body.accessToken}`).expect(401)
  })
})
