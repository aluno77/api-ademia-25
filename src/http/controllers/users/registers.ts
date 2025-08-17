import type { FastifyReply, FastifyRequest } from 'fastify'
import z from 'zod/v4'
import { UserAlreadyExistsError } from '../../../errors/user-already-exists-error.ts'
import { makeRegisterUseCase } from '../../../use-cases/factories/make-register-use-case.ts'

export async function register(request: FastifyRequest, reply: FastifyReply) {
  const registerBodySchema = z.object({
    name: z.string(),
    email: z.string(),
    password: z.string().min(6, 'Password must be at least 6 characters long'),
  })

  const { name, email, password } = registerBodySchema.parse(request.body)

  try {
    const registerUseCase = makeRegisterUseCase()

    await registerUseCase.execute({
      name,
      email,
      password,
    })
  } catch (error) {
    if (error instanceof UserAlreadyExistsError) {
      return reply.status(409).send({ message: error.message })
    }

    throw error //TODO: Tratar esse erro de uma forma mais elegante
  }

  reply.status(201).send({ message: 'User registered successfully!' })
}
