import { PrismaGymsRepository } from '../../repositories/prisma/prisma-gyms-repository.ts'
import { GymUseCase } from '../create-gym.ts'

export function makeCreateGymsUseCase() {
  const gymsRepository = new PrismaGymsRepository()
  const useCase = new GymUseCase(gymsRepository)

  return useCase
}
