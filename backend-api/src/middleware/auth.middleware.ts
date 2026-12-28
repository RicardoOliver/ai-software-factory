import { NextFunction, Request, RequestHandler, Response } from 'express'
import jwt from 'jsonwebtoken'

import { env } from '../config/env'
import { AppError } from '../errors/app-error'
import { UserRepository } from '../repositories/user.repository'

export const authenticate = (users: UserRepository): RequestHandler => (req, _res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    next(new AppError('UNAUTHORIZED', 401, 'Token não fornecido'))
    return
  }

  const invalidToken = new AppError('INVALID_TOKEN', 401, 'Token inválido ou expirado')
  let payload: string | jwt.JwtPayload
  try {
    payload = jwt.verify(authHeader.slice(7), env.jwtSecret, { algorithms: ['HS256'] })
  } catch {
    next(invalidToken)
    return
  }

  if (typeof payload === 'string' || !payload.sub || typeof payload.exp !== 'number') {
    next(invalidToken)
    return
  }

  // A sessão depende da conta atual, inclusive após reinício ou troca de perfil.
  const user = users.findById(payload.sub)
  if (!user || user.email !== payload.email || user.role !== payload.role) {
    next(invalidToken)
    return
  }
  req.user = { id: user.id, email: user.email, role: user.role }
  next()
}

export const authorize = (...roles: Array<'admin' | 'user'>) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('UNAUTHORIZED', 401, 'Usuário não autenticado'))
      return
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError('FORBIDDEN', 403, 'Permissão insuficiente'))
      return
    }

    next()
  }
}
