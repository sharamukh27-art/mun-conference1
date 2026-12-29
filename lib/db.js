import { MongoClient } from 'mongodb'

export const NO_DATABASE = 'MONGO_URL is not set'

// Kept on globalThis so development reloads reuse one connection.
const store = globalThis

async function connect() {
  if (!process.env.MONGO_URL) throw new Error(NO_DATABASE)
  const client = new MongoClient(process.env.MONGO_URL, { serverSelectionTimeoutMS: 6000 })
  await client.connect()
  const db = client.db(process.env.DB_NAME || 'mun_conference')
  await Promise.all([
    db.collection('registrations').createIndex({ id: 1 }),
    // Stops two registrations with one address, even if they arrive together.
    db.collection('registrations').createIndex(
      { emailKey: 1 },
      { unique: true, partialFilterExpression: { emailKey: { $exists: true } } }
    ),
    db.collection('rate_limits').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ])
  return db
}

export function getDb() {
  store.munDb ??= connect().catch((error) => {
    store.munDb = undefined
    throw error
  })
  return store.munDb
}
