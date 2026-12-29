'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowRight, Check, X } from 'lucide-react'
import { CountUp, Reveal, Words } from '@/components/motion'
import { COMMITTEES, committeeById } from '@/lib/committees'
import { DURATION, EASE } from '@/lib/motion'
import { EXPERIENCE } from '@/lib/registration'
import { LoadError, STATUS, Segments } from './parts'
import { useRegistrations, useSetStatus } from './use-registrations'

const dayKey = (date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`

export function Overview() {
  const { data, error, isLoading, refetch } = useRegistrations()
  const [days, setDays] = useState(14)
  const [slice, setSlice] = useState(null)
  const list = useMemo(() => data ?? [], [data])

  const series = useMemo(() => {
    const perDay = {}
    for (const r of list) {
      const key = dayKey(new Date(r.createdAt))
      perDay[key] = (perDay[key] ?? 0) + 1
    }
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    start.setDate(start.getDate() - days + 1)
    let total = list.filter((r) => new Date(r.createdAt) < start).length
    return Array.from({ length: days }, (_, i) => {
      const date = new Date(start)
      date.setDate(start.getDate() + i)
      const added = perDay[dayKey(date)] ?? 0
      total += added
      return { label: date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), added, total }
    })
  }, [list, days])

  if (error && !data) return <LoadError error={error} retry={refetch} />

  const count = (status) => list.filter((r) => r.status === status).length
  const statuses = Object.entries(STATUS).map(([key, s]) => ({ key, ...s, value: count(key) }))
  const shown = statuses.find((s) => s.key === slice) ?? { label: 'In total', value: list.length }
  const newest = Math.max(0, ...series.map((d) => d.added))
  const committees = COMMITTEES.map((c) => ({ ...c, total: list.filter((r) => r.committee1 === c.id).length })).sort((a, b) => b.total - a.total)
  const most = Math.max(1, ...committees.map((c) => c.total))

  return (
    <div className="pb-16">
      <section className="on-dark relative overflow-hidden bg-brown text-ivory">
        <div aria-hidden="true" className="drift pointer-events-none absolute -right-24 -top-32" style={{ '--speed': '14s', '--dx': '-26px', '--dy': '24px' }}>
          <svg width="520" height="520" viewBox="0 0 520 520" fill="none" stroke="#6E5445">{[80, 130, 180, 230].map((r) => <circle key={r} cx="260" cy="260" r={r} strokeDasharray={r === 130 ? '2 8' : undefined} />)}</svg>
        </div>
        <div className="relative px-[clamp(1.25rem,3.2vw,3.5rem)] pb-6 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Words as="h1" onLoad text="The conference so far" className="display text-[clamp(2.6rem,4.6vw,4.8rem)]" />
            <Segments dark id="range" label="Period" value={days} onChange={setDays} options={[14, 30, 90].map((d) => ({ value: d, label: `${d} days` }))} />
          </div>
          <dl className="mt-9 grid grid-cols-2 gap-px bg-[#6a5446] md:grid-cols-4">
            {[
              { label: 'Registrations', value: list.length },
              { label: 'Waiting for review', value: count('pending') },
              { label: 'Countries requested', value: new Set(list.map((r) => r.country)).size },
              { label: 'Colleges', value: new Set(list.map((r) => r.college?.trim().toLowerCase()).filter(Boolean)).size },
            ].map((item, i) => (
              <motion.div key={item.label} className="bg-brown py-4 pr-4 md:[&:not(:first-child)]:pl-7 max-md:[&:nth-child(even)]:pl-6" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08, duration: 0.6, ease: EASE }}>
                <dt className="text-sm text-beige">{item.label}</dt>
                <dd className="display mt-1 text-[clamp(3rem,5vw,5.2rem)]"><CountUp value={item.value} /></dd>
              </motion.div>
            ))}
          </dl>
          <figure className="mt-8" aria-label={`Total registrations over the last ${days} days`}>
            <figcaption className="flex justify-between text-sm text-beige">
              <span>Total registrations</span><span>{newest > 0 ? `Busiest day: ${newest} new` : `Nothing new in ${days} days`}</span>
            </figcaption>
            <div className="mt-3 h-64">
              {!isLoading && (
                <ResponsiveContainer>
                  <AreaChart data={series} margin={{ top: 10, right: 6, left: -22, bottom: 0 }}>
                    <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D08A6E" stopOpacity={0.5} /><stop offset="1" stopColor="#D08A6E" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid vertical={false} stroke="#6a5446" strokeDasharray="2 6" />
                    <XAxis dataKey="label" tick={{ fill: '#CDBDA9', fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={38} />
                    <YAxis allowDecimals={false} tick={{ fill: '#CDBDA9', fontSize: 12 }} axisLine={false} tickLine={false} width={48} />
                    <Tooltip content={<DayTip />} cursor={{ stroke: '#E6DACA', strokeDasharray: '3 5' }} />
                    <Area type="monotone" dataKey="total" stroke="#E0A48B" strokeWidth={2.5} fill="url(#fill)" animationDuration={DURATION.chart} animationEasing="ease-out" activeDot={{ r: 6, fill: '#F5F0E8', stroke: '#B66E52', strokeWidth: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </figure>
        </div>
      </section>

      <div className="grid gap-x-14 gap-y-14 px-[clamp(1.25rem,3.2vw,3.5rem)] pt-12 xl:grid-cols-[19rem_minmax(0,1fr)_minmax(0,1.05fr)]">
        <Reveal>
          <h2 className="display text-3xl">Decisions</h2>
          <div className="relative mt-5 h-60">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={list.length ? statuses.filter((s) => s.value) : [{ key: 'none', value: 1, color: '#E6DACA' }]}
                  dataKey="value" innerRadius="68%" outerRadius="94%" paddingAngle={list.length ? 3 : 0} startAngle={90} endAngle={-270} stroke="none"
                  animationDuration={DURATION.chart} onMouseEnter={(entry) => setSlice(entry.key)} onMouseLeave={() => setSlice(null)}
                >
                  {(list.length ? statuses.filter((s) => s.value) : [{ key: 'none', color: '#E6DACA' }]).map((s) => (
                    <Cell key={s.key} fill={s.color} opacity={slice && slice !== s.key ? 0.35 : 1} style={{ transition: 'opacity 0.3s', outline: 'none' }} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
              <span className="display text-5xl"><CountUp value={shown.value} /></span><span className="text-sm text-umber">{shown.label}</span>
            </div>
          </div>
          <ul className="mt-5 space-y-1">
            {statuses.map((s) => (
              <li key={s.key} onPointerEnter={() => setSlice(s.key)} onPointerLeave={() => setSlice(null)} className="flex items-center gap-3 py-1">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />{s.label}<span className="ml-auto tabular-nums">{s.value}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal index={1}>
          <h2 className="display text-3xl">Committees</h2>
          <ul className="mt-6 space-y-5">
            {committees.map((c, i) => (
              <motion.li layout key={c.id} transition={{ duration: 0.6, ease: EASE }}>
                <div className="flex items-baseline justify-between gap-4"><span>{c.name}</span><span className="display text-2xl"><CountUp value={c.total} /></span></div>
                <div className="mt-1.5 h-2.5 bg-beige">
                  <motion.div className="h-full origin-left" style={{ background: c.id === 'who' ? '#B5A596' : c.id === 'unep' ? '#9DA07B' : c.paper }} initial={{ scaleX: 0 }} animate={{ scaleX: c.total / most }} transition={{ duration: 1, ease: EASE, delay: 0.2 + i * 0.07 }} />
                </div>
              </motion.li>
            ))}
          </ul>
          <h2 className="display mt-12 text-3xl">Experience</h2>
          <div className="mt-5 flex h-36 items-end gap-3">
            {Object.entries(EXPERIENCE).map(([key, label], i) => {
              const value = list.filter((r) => r.experience === key).length
              const top = Math.max(1, ...Object.keys(EXPERIENCE).map((k) => list.filter((r) => r.experience === k).length))
              return (
                <div key={key} className="flex h-full flex-1 flex-col justify-end">
                  <span className="mb-1 text-sm tabular-nums">{value}</span>
                  <motion.div className="origin-bottom bg-olive" style={{ height: `${(value / top) * 70 + 2}%` }} initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE, delay: i * 0.1 }} />
                  <span className="mt-2 block text-xs text-umber first-letter:uppercase" title={label}>{key === 'none' ? 'First time' : key}</span>
                </div>
              )
            })}
          </div>
        </Reveal>

        <Reveal index={2}>
          <div className="flex items-baseline justify-between">
            <h2 className="display text-3xl">Next to review</h2>
            <Link href="/admin/delegates" data-quiet className="underline-draw flex items-center gap-2 text-rust">All delegates <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <ReviewQueue list={list} loading={isLoading} />
        </Reveal>
      </div>
    </div>
  )
}

function DayTip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const { added, total } = payload[0].payload
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="paper px-4 py-3 text-sm text-espresso">
      <p className="text-umber">{label}</p><p className="display mt-1 text-2xl">{total} in total</p><p>{added} new that day</p>
    </motion.div>
  )
}

function ReviewQueue({ list, loading }) {
  const setStatus = useSetStatus()
  const waiting = list.filter((r) => r.status === 'pending').reverse().slice(0, 5)
  if (loading) return <div className="mt-6 space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse bg-beige" />)}</div>
  if (!waiting.length) {
    return <p className="mt-6 border-t border-taupe pt-6 text-lg text-brown">{list.length ? 'Every registration has been reviewed.' : 'No registrations yet. They appear here as soon as someone registers.'}</p>
  }
  return (
    <ul className="mt-5">
      <AnimatePresence initial={false} mode="popLayout">
        {waiting.map((r) => (
          <motion.li key={r.id} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 70 }} transition={{ duration: 0.45, ease: EASE }} className="flex items-center gap-4 border-t border-taupe py-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{r.name}</p>
              <p className="truncate text-sm text-umber">{r.country}, {committeeById(r.committee1)?.code ?? r.committee1}</p>
            </div>
            <button className="grid h-10 w-10 place-items-center border border-taupe transition-colors hover:border-moss hover:bg-moss hover:text-white" aria-label={`Approve ${r.name}`} onClick={() => setStatus.mutate({ id: r.id, name: r.name, status: 'approved' })}><Check className="h-4 w-4" /></button>
            <button className="grid h-10 w-10 place-items-center border border-taupe transition-colors hover:border-rust hover:bg-rust hover:text-white" aria-label={`Reject ${r.name}`} onClick={() => setStatus.mutate({ id: r.id, name: r.name, status: 'rejected' })}><X className="h-4 w-4" /></button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
