import { Decimal } from '@prisma/client/runtime/library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MaxDistanceError } from '../errors/max-distance-error.ts'
import { MaxNumberOfCheckInsError } from '../errors/max-number-of-check-ins-error.ts'
import { InMemoryCheckInsRepository } from '../repositories/in-memory/in-memory-check-ins-repository.ts'
import { InMemoryGymsRepository } from '../repositories/in-memory/in-memory-gyms-repository.ts'
import { CheckInUseCase } from './check-in.ts'

let checkInsRepository: InMemoryCheckInsRepository
let gymsRepository: InMemoryGymsRepository
let sut: CheckInUseCase

describe('Check in Use case', () => {
  beforeEach(async () => {
    checkInsRepository = new InMemoryCheckInsRepository()
    gymsRepository = new InMemoryGymsRepository()
    sut = new CheckInUseCase(checkInsRepository, gymsRepository)

    // Create a gym to check in
    await gymsRepository.create({
      id: 'gym-1',
      title: 'JavaScript Gym',
      description: '',
      phone: '',
      latitude: -2.7009543,
      longitude: -59.6910464,
    })

    vi.useFakeTimers()

    afterEach(() => {
      vi.useRealTimers()
    })
  })

  it('should be able to check in', async () => {
    const { checkIn } = await sut.execute({
      gymId: 'gym-1',
      userId: 'user-1',
      userLatitude: -2.7009543,
      userLongitude: -59.6910464,
    })

    console.log(checkIn)
    expect(checkIn.id).toEqual(expect.any(String))
  })

  it('should not be able to check ins twice in the same day', async () => {
    // Red. Green, refactor.
    vi.setSystemTime(new Date(2024, 3, 10, 8, 0, 0))

    await sut.execute({
      gymId: 'gym-1',
      userId: 'user-1',
      userLatitude: -2.7009543,
      userLongitude: -59.6910464,
    })

    await expect(() =>
      sut.execute({
        gymId: 'gym-1',
        userId: 'user-1',
        userLatitude: -2.7009543,
        userLongitude: -59.6910464,
      })
    ).rejects.toBeInstanceOf(MaxNumberOfCheckInsError)
  })

  it('should be able to check ins twice but in different days', async () => {
    // Red. Green, refactor.
    vi.setSystemTime(new Date(2024, 3, 10, 8, 0, 0))

    await sut.execute({
      gymId: 'gym-1',
      userId: 'user-1',
      userLatitude: -2.7009543,
      userLongitude: -59.6910464,
    })

    vi.setSystemTime(new Date(2024, 3, 11, 8, 0, 0))
    const { checkIn } = await sut.execute({
      gymId: 'gym-1',
      userId: 'user-1',
      userLatitude: -2.7009543,
      userLongitude: -59.6910464,
    })
    expect(checkIn.id).toEqual(expect.any(String))
  })

  it('should not be able to check in on distant gym', async () => {
    gymsRepository.items.push({
      id: 'gym-2',
      title: 'JavaScript Gym',
      description: '',
      phone: '',
      latitude: new Decimal(-3.034924),
      longitude: new Decimal(-60.0216078),
    })

    await expect(() =>
      sut.execute({
        gymId: 'gym-2',
        userId: 'user-1',
        userLatitude: -2.7009543,
        userLongitude: -59.6910464,
      })
    ).rejects.toBeInstanceOf(MaxDistanceError)
  })
})
