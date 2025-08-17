import fastifyCookie from '@fastify/cookie'
import fastifyCors from '@fastify/cors'
import fastifyJwt from '@fastify/jwt'
import fastify from 'fastify'
import { ZodError } from 'zod'
import { env } from './env.ts'

import { checkInsRoutes } from './http/controllers/check-ins/routes.ts'
import { gymsRoutes } from './http/controllers/gyms/routes.ts'
import { usersRoutes } from './http/controllers/users/routes.ts'

export const app = fastify()
// JWT
app.register(fastifyJwt, {
  secret: env.JWT_SECRET, // Secret key for signing JWT tokens
  cookie: {
    cookieName: 'refreshToken', // Name of the cookie to store the refresh token
    signed: false, // Set to true if you want to sign the cookie
  },
  sign: {
    expiresIn: '10m', // minutes
  },
})

// Cookies
app.register(fastifyCookie)

// CORS
app.register(fastifyCors, {
  origin: '*',
})

// Routes
app.register(usersRoutes)
app.register(gymsRoutes)
app.register(checkInsRoutes)

// Error handling Global
app.setErrorHandler((error, _, reply) => {
  if (error instanceof ZodError) {
    return reply
      .status(400)
      .send({ message: 'Validation error', issues: error.format() })
  }

  if (env.NODE_ENV !== 'production') {
    console.error(error)
  } else {
    //TODO: Here we should log the error to an external service
  }

  reply.status(500).send({ message: 'Internal server error' })
})
