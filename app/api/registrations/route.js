import { v4 as uuid } from 'uuid'
import { ApiError, handler, limit, ok } from '@/lib/api'
import { getDb } from '@/lib/db'
import { RegistrationSchema, UpdateSchema } from '@/lib/registration'

const registrations = async () => (await getDb()).collection('registrations')

export const GET = handler(async () => {
  const collection = await registrations()
  const all = await collection.find({}, { projection: { _id: 0, emailKey: 0 } }).sort({ createdAt: -1 }).toArray()
  return ok({ registrations: all })
}, { admin: true })

export const POST = handler(async (request) => {
  const body = await request.json()
  // A field people never see. Only automated form fillers complete it.
  if (body?.website) throw new ApiError(400, 'The registration could not be accepted')
  const data = RegistrationSchema.parse(body)
  // Generous, because a whole school may register from one network.
  await limit(request, 'register', 60, 60)

  const collection = await registrations()
  const taken = new ApiError(409, 'This email address is already registered', 'email')
  if (await collection.findOne({ email: data.email }, { projection: { id: 1 } })) throw taken

  const now = new Date().toISOString()
  const registration = { id: uuid(), ...data, status: 'pending', createdAt: now, updatedAt: now }
  try {
    await collection.insertOne({ ...registration, emailKey: data.email })
  } catch (error) {
    if (error?.code === 11000) throw taken
    throw error
  }
  return ok({ registration, message: 'Registration submitted successfully' }, 201)
})

export const PUT = handler(async (request) => {
  const { id, status } = UpdateSchema.parse(await request.json())
  const collection = await registrations()
  const updatedAt = new Date().toISOString()
  const { matchedCount } = await collection.updateOne({ id }, { $set: { status, updatedAt } })
  if (!matchedCount) throw new ApiError(404, 'Registration not found')
  return ok({ message: 'Registration status updated successfully' })
}, { admin: true })

export const DELETE = handler(async (request) => {
  const id = new URL(request.url).searchParams.get('id')
  if (!id) throw new ApiError(400, 'Missing registration ID')
  const collection = await registrations()
  const { deletedCount } = await collection.deleteOne({ id })
  if (!deletedCount) throw new ApiError(404, 'Registration not found')
  return ok({ message: 'Registration deleted successfully' })
}, { admin: true })
