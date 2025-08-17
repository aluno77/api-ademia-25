import { describe } from 'node:test'
import request from 'supertest'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { app } from '../../../app.ts'
import { createAndAuthenticateUser } from '../../../utils/test/create-and-authenticate-user.ts'

describe('nearby Gym (e2e)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to search for nearby gyms', async () => {
    const { token } = await createAndAuthenticateUser(app, true)

    await request(app.server)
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

    await request(app.server)
      .post('/gyms')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'TypeScript Gym',
        description: 'A nice gym',
        location: 'Location A',
        phone: '123-456-7890',
        latitude: -3.0444875,
        longitude: -60.049505,
      })
    const response = await request(app.server)
      .get('/gyms/nearby')
      .query({ latitude: -2.7009543, longitude: -59.6910464 })
      .set('Authorization', `Bearer ${token}`)
      .send()

    expect(response.statusCode).toEqual(200)
    expect(response.body.gyms).toHaveLength(1)
    expect(response.body).toEqual([
      expect.objectContaining({
        title: 'JavaScript Gym',
      }),
    ])
  })
})
