import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryGymsRepository } from '../repositories/in-memory/in-memory-gyms-repository.ts'
import { GymUseCase } from './create-gym.ts'

let gymsRepository: InMemoryGymsRepository
let sut: GymUseCase
describe('Create Gym Use case', () => {
  beforeEach(() => {
    gymsRepository = new InMemoryGymsRepository()
    sut = new GymUseCase(gymsRepository)
  })

  it('should be able to create a gym', async () => {
    const { gym } = await sut.execute({
      title: 'JavaScript Gym',
      description: null,
      phone: null,
      latitude: -2.7009543,
      longitude: -59.6910464,
    })

    expect(gym.id).toEqual(expect.any(String))
  })
})
