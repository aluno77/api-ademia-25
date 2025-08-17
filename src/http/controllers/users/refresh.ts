import type { FastifyReply, FastifyRequest } from 'fastify'

export async function refresh(request: FastifyRequest, reply: FastifyReply) {
  await request.jwtVerify({ onlyCookie: true })

  const { role } = request.user // Access the user's role from the JWT payload if needed

  const token = await reply.jwtSign(
    {
      role,
    },
    {
      sign: {
        sub: request.user.sub, // Use the user ID from the JWT payload
      },
    }
  )
  const refreshToken = await reply.jwtSign(
    {
      role,
    },
    {
      sign: {
        sub: request.user.sub,
        expiresIn: '7d', // Refresh token valid for 7 days
      },
    }
  )

  reply
    .setCookie('refreshToken', refreshToken, {
      path: '/',
      httpOnly: true,
      secure: true, // Set to true in production
      sameSite: true,
    })
    .status(200)
    .send({ token })
}
