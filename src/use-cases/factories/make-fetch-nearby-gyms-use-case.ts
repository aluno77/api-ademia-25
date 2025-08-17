import { PrismaGymsRepository } from '../../repositories/prisma/prisma-gyms-repository.ts'
import { FetchNearbyUseCase } from '../fetch-nearby-gyms.ts'

export function makeFetchNearbyGymsUseCase() {
  const gymsRepository = new PrismaGymsRepository()
  const useCase = new FetchNearbyUseCase(gymsRepository)

  return useCase
}
