import { Router } from 'express'
import { z } from 'zod'

import { AuthController } from '../controllers/auth.controller'
import { validate } from '../middleware/validate.middleware'

const registerSchema = z.strictObject({
  name: z.string().trim().min(2).max(120),
  email: z.email().toLowerCase(),
  password: z.string().min(8).max(128),
})

const loginSchema = z.object({
  email: z.email().toLowerCase(),
  password: z.string().min(8).max(128),
})

export const createAuthRoutes = (authController: AuthController): Router => {
  const router = Router()

  router.post('/register', validate({ body: registerSchema }), authController.register)
  router.post('/login', validate({ body: loginSchema }), authController.login)

  return router
}
