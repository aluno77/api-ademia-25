import type { FastifyInstance } from 'fastify'

import { verifyJWT } from '../../../middlewares/verify-jwt.ts'
import { verifyUserRole } from '../../../middlewares/verify-user-role.ts'
import { create } from './create.ts'
import { nearby } from './nearby.ts'
import { search } from './search.ts'

export async function gymsRoutes(app: FastifyInstance) {
  app.addHook('onRequest', verifyJWT)

  app.get('/gyms/search', search)
  app.get('/gyms/nearby', nearby)

  app.post('/gyms', { onRequest: [verifyUserRole('ADMIN')] }, create)
}
