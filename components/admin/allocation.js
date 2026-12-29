'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { CountUp, Words } from '@/components/motion'
import { Emblem } from '@/components/site/emblem'
import { COMMITTEES } from '@/lib/committees'
import { EASE } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { LoadError, Segments, STATUS } from './parts'
import { useRegistrations } from './use-registrations'

/** Who is sitting where. Countries asked for by more than one delegate stand out. */
export function Allocation() {
  const { data, error, isLoading, refetch } = useRegistrations()
  const [view, setView] = useState('all')

  const rooms = useMemo(() => COMMITTEES.map((c) => {
    const people = (data ?? []).filter((r) => r.committee1 === c.id && r.status !== 'rejected')
    const seats = {}
    for (const person of people) (seats[person.country] ??= []).push(person)
    const countries = Object.entries(seats)
      .map(([country, requests]) => ({ country, requests, approved: requests.some((r) => r.status === 'approved') }))
      .sort((a, b) => b.requests.length - a.requests.length || a.country.localeCompare(b.country))
    return { ...c, people, countries, clashes: countries.filter((s) => s.requests.length > 1).length }
  }), [data])

  if (error && !data) return <LoadError error={error} retry={refetch} />
  const clashes = rooms.reduce((sum, room) => sum + room.clashes, 0)

  return (
    <div className="on-dark min-h-full bg-charcoal px-[clamp(1.25rem,3.2vw,3.5rem)] pb-20 pt-10 text-ivory">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Words as="h1" onLoad text="Who sits where" className="display text-[clamp(3rem,6vw,6.4rem)]" />
          <p className="mt-4 max-w-xl text-lg text-beige">
            {isLoading ? 'Loading the rooms' : clashes ? `${clashes} ${clashes === 1 ? 'country has' : 'countries have'} been requested by more than one delegate in the same committee.` : 'No two delegates have asked for the same country in one committee.'}
          </p>
        </div>
        <Segments dark id="allocation" label="Show" value={view} onChange={setView} options={[{ value: 'all', label: 'Every country' }, { value: 'clashes', label: 'Clashes only', count: clashes }]} />
      </div>

      <div className="mt-12 grid gap-px bg-[#4b443f] md:grid-cols-2 2xl:grid-cols-3">
        {rooms.map((room, i) => {
          const shown = view === 'clashes' ? room.countries.filter((c) => c.requests.length > 1) : room.countries
          const approved = room.people.filter((p) => p.status === 'approved').length
          return (
            <motion.section
              key={room.id} aria-label={room.name}
              initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }} animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 0.8, ease: EASE, delay: 0.1 + i * 0.09 }}
              className="flex min-h-[21rem] flex-col bg-charcoal p-7"
            >
              <div className="flex items-start justify-between gap-5">
                <div><p className="mono text-sm text-taupe">{room.code}</p><h2 className="display mt-2 text-[2.1rem]">{room.name}</h2></div>
                <Emblem id={room.id} className="h-16 w-16 flex-none text-taupe" />
              </div>
              <div className="mt-5 flex items-baseline gap-3"><span className="display text-5xl"><CountUp value={room.people.length} /></span><span className="text-beige">{room.people.length === 1 ? 'delegate' : 'delegates'}, {approved} approved</span></div>
              <div className="mt-3 h-1.5 bg-[#4b443f]"><motion.div className="h-full origin-left" style={{ background: STATUS.approved.color }} initial={{ scaleX: 0 }} animate={{ scaleX: room.people.length ? approved / room.people.length : 0 }} transition={{ duration: 1, ease: EASE, delay: 0.5 }} /></div>
              <ul className="mt-6 flex flex-wrap gap-2">
                <AnimatePresence mode="popLayout">
                  {shown.map((seat) => (
                    <motion.li key={seat.country} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.35, ease: EASE }} whileHover={{ y: -4 }}>
                      <Link
                        data-quiet href={`/admin/delegates?q=${encodeURIComponent(seat.country)}&committee=${room.id}`}
                        className={cn('display block border-t-4 bg-antique px-3.5 pb-1.5 pt-2 text-xl leading-tight text-espresso', seat.requests.length > 1 ? 'border-terracotta' : seat.approved ? 'border-olive' : 'border-taupe')}
                      >
                        {seat.country}{seat.requests.length > 1 && <span className="ml-2 font-sans text-sm font-medium text-rust">{seat.requests.length} requests</span>}
                      </Link>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              {!isLoading && !shown.length && <p className="text-taupe">{view === 'clashes' ? 'No clashes here.' : 'No one has chosen this committee yet.'}</p>}
            </motion.section>
          )
        })}
      </div>
      <p className="mt-6 text-sm text-taupe">Olive edge: approved. Terracotta edge: requested more than once. Select a country to see who asked for it.</p>
    </div>
  )
}
