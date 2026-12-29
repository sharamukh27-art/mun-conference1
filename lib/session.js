import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE = 'mun_admin'
const HOURS = 12

const digest = (value) => createHash('sha256').update(value).digest()
const password = () => process.env.ADMIN_PASSWORD || ''

export const isAdminConfigured = () => password().length >= 10

// The signing key comes from the password, so changing the password signs everyone out.
const sign = (value) => createHmac('sha256', digest(`mun-session:${password()}`)).update(value).digest('base64url')

export const isCorrectPassword = (attempt) =>
  isAdminConfigured() && timingSafeEqual(digest(attempt), digest(password()))

export async function startSession() {
  const expires = String(Date.now() + HOURS * 3600_000)
  const jar = await cookies()
  jar.set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production' && !process.env.ALLOW_INSECURE_COOKIE,
    path: '/',
    maxAge: HOURS * 3600,
  })
}

export async function endSession() {
  const jar = await cookies()
  jar.delete(COOKIE)
}

export async function isAdmin() {
  if (!isAdminConfigured()) return false
  const jar = await cookies()
  const [expires, signature] = (jar.get(COOKIE)?.value || '').split('.')
  if (!expires || !signature || !(Number(expires) > Date.now())) return false
  return timingSafeEqual(digest(signature), digest(sign(expires)))
}
