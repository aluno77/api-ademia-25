import type { FastifyReply, FastifyRequest } from 'fastify'
import z from 'zod/v4'
import { makeCreateGymsUseCase } from '../../../use-cases/factories/make-create-gyms-use-case.ts'

export async function create(request: FastifyRequest, reply: FastifyReply) {
  const createGymBodySchema = z.object({
    title: z.string(),
    description: z.string().nullable(),
    phone: z.string().nullable(),
    latitude: z.number().refine(val => {
      return Math.abs(val) <= 90
    }),
    longitude: z.number().refine(val => {
      return Math.abs(val) <= 180
    }),
  })

  const { title, description, phone, latitude, longitude } =
    createGymBodySchema.parse(request.body)

  const createGymsUseCase = makeCreateGymsUseCase()

  await createGymsUseCase.execute({
    title,
    description,
    phone,
    latitude,
    longitude,
  })

  return reply.status(201).send()
}
