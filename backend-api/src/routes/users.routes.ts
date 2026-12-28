import { Router } from 'express'

import { UserRepository } from '../repositories/user.repository'
import { UsersController } from '../controllers/users.controller'
import { authenticate, authorize } from '../middleware/auth.middleware'

export const createUsersRoutes = (usersController: UsersController, users: UserRepository): Router => {
  const requireUser = authenticate(users)
  const router = Router()

  router.get('/me', requireUser, usersController.me)
  router.get('/admin/stats', requireUser, authorize('admin'), usersController.adminStats)

  return router
}
