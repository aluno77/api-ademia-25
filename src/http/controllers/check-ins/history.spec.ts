import { describe } from 'node:test'
import request from 'supertest'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { app } from '../../../app.ts'
import { prisma } from '../../../database/prisma.ts'
import { createAndAuthenticateUser } from '../../../utils/test/create-and-authenticate-user.ts'

describe('Check in History (e2e)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to list the history  of check ins', async () => {
    const { token } = await createAndAuthenticateUser(app)

    const user = await prisma.user.findFirstOrThrow()

    const gyms = await prisma.gym.create({
      data: {
        title: 'JavaScript Gym',
        description: 'A nice gym',
        latitude: -2.7009543,
        longitude: -59.6910464,
      },
    })

    await prisma.checkIn.createMany({
      data: [
        {
          user_Id: user.id,
          gym_Id: gyms.id,
        },
        {
          user_Id: user.id,
          gym_Id: gyms.id,
        },
      ],
    })

    const response = await request(app.server)
      .get('/check-ins/history')
      .set('Authorization', `Bearer ${token}`)
      .send()

    expect(response.statusCode).toEqual(200)
    expect(response.body.checkIns).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: expect.any(String),
          gym_Id: gyms.id,
          user_Id: user.id,
        }),
      ])
    )
  })
})
