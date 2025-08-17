import { randomUUID } from 'node:crypto'
import { type Gym, Prisma } from '../../generated/prisma/client.ts'
import type { GymCreateInput } from '../../generated/prisma/models.ts'
import { getDistanceBetweenCoordinates } from '../../utils/getDistanceBetweenCoordinates.ts'
import type { GymsRepository } from '../gyms-repository.ts'

export class InMemoryGymsRepository implements GymsRepository {
  public items: Gym[] = []

  async findById(id: string) {
    const gym = this.items.find(item => item.id === id)
    if (!gym) {
      return null
    }
    return gym
  }

  async findManyNearby(params: { latitude: number; longitude: number }) {
    return this.items.filter(item => {
      const distance = getDistanceBetweenCoordinates(
        { latitude: params.latitude, longitude: params.longitude },
        {
          latitude: item.latitude.toNumber(),
          longitude: item.longitude.toNumber(),
        }
      )

      console.log(distance)
      return distance < 10 // 10km
    })
  }

  async searchMany(query: string, page: number) {
    return this.items
      .filter(item => item.title.includes(query))
      .slice((page - 1) * 20, page * 20)
  }

  async create(data: GymCreateInput) {
    const gym = {
      id: data.id ?? randomUUID(),
      title: data.title,
      phone: data.phone ?? null,
      description: data.description ?? null,
      latitude: new Prisma.Decimal(data.latitude.toString()),
      longitude: new Prisma.Decimal(data.longitude.toString()),
      created_at: new Date(),
    }

    this.items.push(gym)

    return gym
  }
}
