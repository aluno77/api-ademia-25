import type { FastifyReply, FastifyRequest } from 'fastify'
import z from 'zod/v4'
import { makeCreateCheckInUseCase } from '../../../use-cases/factories/make-create-check-in-use-case.ts'

export async function create(request: FastifyRequest, reply: FastifyReply) {
  const createCheckInParamsSchema = z.object({
    gymId: z.string().uuid(),
  })

  const createCheckInBodySchema = z.object({
    latitude: z.coerce.number().refine(val => {
      return Math.abs(val) <= 90
    }),
    longitude: z.coerce.number().refine(val => {
      return Math.abs(val) <= 180
    }),
  })

  const { gymId } = createCheckInParamsSchema.parse(request.params)
  const { latitude, longitude } = createCheckInBodySchema.parse(request.body)

  const createCheckInUseCase = makeCreateCheckInUseCase()

  await createCheckInUseCase.execute({
    gymId,
    userId: request.user.sub,
    userLongitude: longitude,
    userLatitude: latitude,
  })

  return reply.status(201).send()
}
