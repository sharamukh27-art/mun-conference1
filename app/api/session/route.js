import { ApiError, handler, limit, ok } from '@/lib/api'
import { endSession, isAdminConfigured, isCorrectPassword, startSession } from '@/lib/session'

export const POST = handler(async (request) => {
  if (!isAdminConfigured()) {
    throw new ApiError(503, 'Admin sign-in is not set up. Add ADMIN_PASSWORD, at least 10 characters, to the .env file.')
  }
  const { password } = await request.json()
  await limit(request, 'login', 10, 15)
  if (typeof password !== 'string' || !isCorrectPassword(password)) throw new ApiError(401, 'That password is not right')
  await startSession()
  return ok({})
})

export const DELETE = handler(async () => {
  await endSession()
  return ok({})
})
