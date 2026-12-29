'use client'

import { Fragment, Suspense, useDeferredValue, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, ChevronDown, Download, Search } from 'lucide-react'
import { Words } from '@/components/motion'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { COMMITTEES, committeeById } from '@/lib/committees'
import { toCsv } from '@/lib/csv'
import { EASE } from '@/lib/motion'
import { EXPERIENCE, YEARS } from '@/lib/registration'
import { cn } from '@/lib/utils'
import { LoadError, STATUS, Segments, StatusMark, formatDay } from './parts'
import { useRegistrations, useRemove, useSetStatus } from './use-registrations'

const PAGE = 25
const COLUMNS = [
  { key: 'name', label: 'Delegate' },
  { key: 'country', label: 'Country' },
  { key: 'committee1', label: 'Committee' },
  { key: 'createdAt', label: 'Registered' },
  { key: 'status', label: 'Status' },
]

export function Delegates() {
  return <Suspense><Table /></Suspense>
}

function Table() {
  const params = useSearchParams()
  const { data, error, isLoading, refetch } = useRegistrations()
  const [search, setSearch] = useState(params.get('q') ?? '')
  const [status, setStatusFilter] = useState('all')
  const [committee, setCommittee] = useState(committeeById(params.get('committee'))?.id ?? '')
  const [sort, setSort] = useState({ key: 'createdAt', down: true })
  const [open, setOpen] = useState(null)
  const [limit, setLimit] = useState(PAGE)
  const [removing, setRemoving] = useState(null)
  const setStatus = useSetStatus()
  const remove = useRemove()
  const query = useDeferredValue(search.trim().toLowerCase())

  const list = useMemo(() => data ?? [], [data])
  const matching = useMemo(
    () => list.filter((r) =>
      (!committee || r.committee1 === committee) &&
      (!query || [r.name, r.email, r.college, r.city, r.country, r.phone].some((v) => v?.toLowerCase().includes(query)))),
    [list, committee, query]
  )
  const rows = useMemo(() => {
    const filtered = status === 'all' ? matching : matching.filter((r) => r.status === status)
    const sorted = [...filtered].sort((a, b) => String(a[sort.key] ?? '').localeCompare(String(b[sort.key] ?? '')))
    return sort.down ? sorted.reverse() : sorted
  }, [matching, status, sort])

  if (error && !data) return <LoadError error={error} retry={refetch} />

  const download = () => {
    const url = URL.createObjectURL(new Blob(['\ufeff', toCsv(rows)], { type: 'text/csv' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: 'mun-delegates.csv' })
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="min-h-full bg-antique px-[clamp(1.25rem,3.2vw,3.5rem)] pb-20 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Words as="h1" onLoad text="Delegates" className="display text-[clamp(3rem,6vw,6.4rem)]" />
        <button className="btn btn-line" onClick={download} disabled={!rows.length}><Download className="h-4 w-4" /> Download {rows.length} as CSV</button>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5, ease: EASE }} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <label className="relative min-w-[16rem] flex-1 lg:max-w-sm">
          <span className="sr-only">Search delegates</span>
          <Search className="absolute left-0 top-3.5 h-5 w-5 text-umber" />
          <input type="search" className="field !pl-8" placeholder="Name, college, city or country" value={search} onChange={(e) => { setSearch(e.target.value); setLimit(PAGE) }} />
        </label>
        <Segments
          id="status-filter" label="Status" value={status} onChange={(v) => { setStatusFilter(v); setLimit(PAGE) }}
          options={[{ value: 'all', label: 'All', count: matching.length }, ...Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label, count: matching.filter((r) => r.status === value).length }))]}
        />
        <label className="w-56"><span className="sr-only">Committee</span>
          <select className="field" value={committee} onChange={(e) => { setCommittee(e.target.value); setLimit(PAGE) }}>
            <option value="">Every committee</option>
            {COMMITTEES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      </motion.div>

      <div className="relative mt-8 overflow-x-auto">
        <table className="w-full min-w-[880px] border-collapse text-left">
          <thead>
            <tr className="border-b border-espresso">
              {COLUMNS.map((column) => {
                const active = sort.key === column.key
                return (
                  <th key={column.key} className="py-1 pr-4 text-sm font-medium" aria-sort={active ? (sort.down ? 'descending' : 'ascending') : 'none'}>
                    <button className="flex items-center gap-2 py-2.5" onClick={() => setSort({ key: column.key, down: active ? !sort.down : false })}>
                      {column.label}
                      <ArrowUp className={cn('h-3.5 w-3.5 transition-[transform,opacity] duration-300', active ? 'opacity-100' : 'opacity-0', sort.down && 'rotate-180')} />
                    </button>
                  </th>
                )
              })}
              <th className="w-14"><span className="sr-only">Details</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, limit).map((r, i) => {
              const expanded = open === r.id
              return (
                <Fragment key={r.id}>
                  <motion.tr
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE, delay: Math.min(i % PAGE, 12) * 0.035 }}
                    onClick={(event) => !event.target.closest('a,button') && setOpen(expanded ? null : r.id)}
                    className={cn('cursor-pointer border-b border-[#ddd0bf] transition-colors hover:bg-ivory', expanded && 'bg-ivory')}
                  >
                    <td className="max-w-[20rem] py-4 pr-4"><p className="truncate font-medium">{r.name}</p><p className="truncate text-sm text-umber">{r.college}</p></td>
                    <td className="display pr-4 text-2xl">{r.country}</td>
                    <td className="mono pr-4 text-sm">{committeeById(r.committee1)?.code ?? r.committee1}</td>
                    <td className="whitespace-nowrap pr-4 text-umber">{formatDay(r.createdAt)}</td>
                    <td className="pr-4"><StatusMark status={r.status} /></td>
                    <td>
                      <button className="grid h-10 w-10 place-items-center" aria-expanded={expanded} aria-label={`Details for ${r.name}`} onClick={() => setOpen(expanded ? null : r.id)}>
                        <ChevronDown className={cn('h-5 w-5 transition-transform duration-300', expanded && 'rotate-180')} />
                      </button>
                    </td>
                  </motion.tr>
                  <AnimatePresence initial={false}>
                    {expanded && (
                      <tr className="bg-ivory">
                        <td colSpan={6}>
                          <motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
                            <div className="border-b border-espresso px-6 pb-7 pt-3">
                              <dl className="grid grid-cols-2 gap-x-10 gap-y-5 md:grid-cols-4">
                                <Item label="Email"><a className="underline-draw text-rust" href={`mailto:${r.email}`}>{r.email}</a></Item>
                                <Item label="Phone">{r.phone}</Item>
                                <Item label="City">{r.city}</Item>
                                <Item label="Course">{[r.course, YEARS[r.year] ?? r.year].filter(Boolean).join(', ')}</Item>
                                <Item label="Experience">{EXPERIENCE[r.experience] ?? r.experience}</Item>
                                <Item label="LinkedIn">{/^https:\/\//.test(r.linkedin ?? '') ? <a className="underline-draw text-rust" href={r.linkedin} target="_blank" rel="noopener noreferrer">Open profile</a> : null}</Item>
                                <Item label="Needs" wide>{r.requirements}</Item>
                              </dl>
                              <div className="mt-7 flex flex-wrap gap-3">
                                {['approved', 'rejected', 'pending'].filter((s) => s !== r.status).map((s) => (
                                  <button key={s} className={cn('btn min-h-[2.75rem]', s !== 'approved' && 'btn-line')} onClick={() => setStatus.mutate({ id: r.id, name: r.name, status: s })}>
                                    {{ approved: 'Approve', rejected: 'Reject', pending: 'Move back to pending' }[s]}
                                  </button>
                                ))}
                                <button className="ml-auto text-rust underline-draw" onClick={() => setRemoving(r)}>Delete registration</button>
                              </div>
                            </div>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </AnimatePresence>
                </Fragment>
              )
            })}
          </tbody>
        </table>
        {isLoading && <div className="space-y-px pt-px">{[...Array(7)].map((_, i) => <div key={i} className="h-[4.5rem] animate-pulse bg-[#efe6da]" style={{ animationDelay: `${i * 90}ms` }} />)}</div>}
        {!isLoading && !rows.length && (
          <p className="py-16 text-center text-lg text-brown">{list.length ? 'No delegates match. Try a different search or filter.' : 'No registrations yet. They appear here as soon as someone registers.'}</p>
        )}
      </div>
      {rows.length > limit && <button className="btn btn-line mt-8" onClick={() => setLimit(limit + PAGE)}>Show {Math.min(PAGE, rows.length - limit)} more of {rows.length - limit}</button>}

      <Dialog open={Boolean(removing)} onOpenChange={(next) => !next && setRemoving(null)}>
        <DialogContent className="max-w-md border-0 bg-antique p-8">
          <DialogTitle className="display text-4xl font-normal">Delete {removing?.name}?</DialogTitle>
          <DialogDescription className="text-base text-brown">Their registration and details will be gone for good. To keep a record, reject it instead.</DialogDescription>
          <div className="mt-3 flex gap-3">
            <button className="btn min-h-[2.75rem] !border-rust !bg-rust" onClick={() => { remove.mutate({ id: removing.id, name: removing.name }); setOpen(null); setRemoving(null) }}>Delete</button>
            <button className="btn btn-line min-h-[2.75rem]" onClick={() => setRemoving(null)}>Keep it</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Item({ label, children, wide }) {
  return <div className={wide ? 'col-span-2' : undefined}><dt className="text-sm text-umber">{label}</dt><dd className="mt-0.5 break-words">{children || 'Not given'}</dd></div>
}
