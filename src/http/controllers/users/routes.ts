import type { FastifyInstance } from 'fastify'

import { verifyJWT } from '../../../middlewares/verify-jwt.ts'

import { authenticate } from './authenticate.ts'
import { profile } from './profile.ts'
import { refresh } from './refresh.ts'
import { register } from './registers.ts'

export async function usersRoutes(app: FastifyInstance) {
  app.post('/users', register) // create user
  app.post('/sessions', authenticate) //login

  app.patch('/token/refresh', refresh) //refresh token

  //Authenticated
  app.get('/me', { onRequest: [verifyJWT] }, profile)
}
