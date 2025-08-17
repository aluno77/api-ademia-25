import { describe } from 'node:test'
import request from 'supertest'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { app } from '../../../app.ts'
import { createAndAuthenticateUser } from '../../../utils/test/create-and-authenticate-user.ts'

describe('Profile (e2e)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to get user profile', async () => {
    const { token } = await createAndAuthenticateUser(app)

    const profilerResponse = await request(app.server)
      .get('/me')
      .set('Authorization', `Bearer ${token}`)
      .send()

    expect(profilerResponse.statusCode).toEqual(200)
    expect(profilerResponse.body.user).toEqual(
      expect.objectContaining({
        email: 'John@example.com',
      })
    )
  })
})
