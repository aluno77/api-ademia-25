import { describe } from 'node:test'
import request from 'supertest'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { app } from '../../../app.ts'
import { createAndAuthenticateUser } from '../../../utils/test/create-and-authenticate-user.ts'

describe('Create Gym (e2e)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to create a gym', async () => {
    const { token } = await createAndAuthenticateUser(app, true)

    const response = await request(app.server)
      .post('/gyms')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'JavaScript Gym',
        description: 'A nice gym',
        location: 'Location A',
        phone: '123-456-7890',
        latitude: -2.7009543,
        longitude: -59.6910464,
      })

    expect(response.statusCode).toEqual(201)
  })
})
