import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { getDb, NO_DATABASE } from './db'
import { isAdmin } from './session'

export class ApiError extends Error {
  constructor(status, message, field) {
    super(message)
    this.status = status
    this.field = field
  }
}

export const ok = (data, status = 200) =>
  NextResponse.json({ success: true, ...data }, { status, headers: { 'Cache-Control': 'no-store' } })

const fail = (status, error, field) =>
  NextResponse.json({ success: false, error, field }, { status, headers: { 'Cache-Control': 'no-store' } })

/** Turns every failure into the same JSON shape, without leaking internals. */
export function handler(run, { admin = false } = {}) {
  return async (request) => {
    try {
      if (admin && !(await isAdmin())) throw new ApiError(401, 'Please sign in')
      return await run(request)
    } catch (error) {
      if (error instanceof ApiError) return fail(error.status, error.message, error.field)
      if (error instanceof ZodError) return fail(400, error.issues[0].message, error.issues[0].path[0])
      if (error instanceof SyntaxError) return fail(400, 'The request was not valid JSON')
      if (error?.name === 'MongoServerSelectionError' || error?.message === NO_DATABASE) {
        console.error('Cannot reach MongoDB. Check MONGO_URL in the .env file.')
        return fail(503, 'The database is not connected, so nothing can be saved or loaded right now.')
      }
      console.error(`[${request.method} ${new URL(request.url).pathname}]`, error)
      return fail(500, 'The server could not complete that. Please try again.')
    }
  }
}

export async function limit(request, name, max, minutes) {
  const ip = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim()
  const window = Math.floor(Date.now() / (minutes * 60_000))
  const db = await getDb()
  const entry = await db.collection('rate_limits').findOneAndUpdate(
    { _id: `${name}:${ip}:${window}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * minutes * 60_000) } },
    { upsert: true, returnDocument: 'after' }
  )
  if (entry.count > max) throw new ApiError(429, 'Too many attempts. Please wait a while and try again.')
}
