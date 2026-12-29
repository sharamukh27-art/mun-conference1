'use client'

import { motion } from 'framer-motion'
import { SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'

export const STATUS = {
  pending: { label: 'Pending', color: '#B66E52', text: 'text-rust' },
  approved: { label: 'Approved', color: '#777B5B', text: 'text-moss' },
  rejected: { label: 'Rejected', color: '#8C7768', text: 'text-umber' },
}

export function StatusMark({ status }) {
  const { label, color, text } = STATUS[status] ?? STATUS.pending
  return (
    <span className={cn('inline-flex items-center gap-2.5 whitespace-nowrap text-sm font-medium', text)}>
      <span className={cn('h-2 w-2 rounded-full', status === 'pending' && 'pulse-dot')} style={{ background: color }} />{label}
    </span>
  )
}

/** A filter whose highlight slides to the choice you make. */
export function Segments({ id, options, value, onChange, label, dark }) {
  return (
    <div role="group" aria-label={label} className={cn('inline-flex flex-wrap border', dark ? 'border-[#6a5446]' : 'border-taupe')}>
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value} aria-pressed={active} onClick={() => onChange(option.value)}
            className={cn('relative h-10 px-4 text-sm transition-colors', dark ? (active ? 'text-espresso' : 'text-beige') : active ? 'text-ivory' : 'text-brown')}
          >
            {active && <motion.span layoutId={id} className={cn('absolute inset-0', dark ? 'bg-beige' : 'bg-espresso')} transition={SPRING} />}
            <span className="relative">{option.label}{option.count !== undefined && <span className="ml-2 opacity-70">{option.count}</span>}</span>
          </button>
        )
      })}
    </div>
  )
}

export function LoadError({ error, retry }) {
  return (
    <div className="p-10" role="alert">
      <h1 className="display text-5xl">The registrations didn’t load</h1>
      <p className="mt-4 max-w-md text-lg text-brown">{error.message}</p>
      <button className="btn mt-8" onClick={retry}>Try again</button>
    </div>
  )
}

export const formatDay = (value) =>
  new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
