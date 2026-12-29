import { handler, ok } from '@/lib/api'
import { getDb } from '@/lib/db'
import { COMMITTEE_IDS } from '@/lib/committees'

export const dynamic = 'force-dynamic'

/** Public. Shows which countries have been requested, and nothing about who asked. */
export const GET = handler(async () => {
  const db = await getDb()
  const rows = await db.collection('registrations')
    .find({ status: { $ne: 'rejected' } }, { projection: { _id: 0, committee1: 1, country: 1 } })
    .toArray()
  const committees = Object.fromEntries(COMMITTEE_IDS.map((id) => [id, { total: 0, countries: [] }]))
  for (const { committee1, country } of rows) {
    const entry = committees[committee1]
    if (!entry) continue
    entry.total += 1
    if (country && !entry.countries.includes(country)) entry.countries.push(country)
  }
  return ok({ committees })
})
