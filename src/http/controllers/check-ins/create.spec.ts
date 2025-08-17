import { describe } from 'node:test'
import request from 'supertest'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { app } from '../../../app.ts'
import { prisma } from '../../../database/prisma.ts'
import { createAndAuthenticateUser } from '../../../utils/test/create-and-authenticate-user.ts'

describe('Create Check in (e2e)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to create a check in', async () => {
    const { token } = await createAndAuthenticateUser(app)

    const gyms = await prisma.gym.create({
      data: {
        title: 'JavaScript Gym',
        description: 'A nice gym',
        latitude: -2.7009543,
        longitude: -59.6910464,
      },
    })

    const response = await request(app.server)
      .post(`/gyms/${gyms.id}/check-ins`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        latitude: -2.7009543,
        longitude: -59.6910464,
      })

    expect(response.statusCode).toEqual(201)
  })
})
