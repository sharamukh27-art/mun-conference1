'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { CountUp, Reveal, Tilt, Words } from '@/components/motion'
import { Emblem } from './emblem'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { COMMITTEES } from '@/lib/committees'
import { request } from '@/lib/client'
import { EASE } from '@/lib/motion'

export const useAvailability = () =>
  useQuery({ queryKey: ['availability'], queryFn: () => request('/api/availability').then((r) => r.committees), refetchInterval: 60_000 })

/** Six dossiers. The briefing sheet slides out of its folder when you reach for it. */
export function Committees() {
  const [open, setOpen] = useState(null)
  const { data } = useAvailability()

  return (
    <section id="committees" className="relative overflow-hidden py-28 lg:py-40">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_24rem]">
          <Words as="h2" text="Choose the room you want to be in." className="display max-w-[13ch] text-[clamp(3rem,7.6vw,8.2rem)]" />
          <Reveal className="text-lg leading-relaxed text-brown">
            Six committees, from a gentle first conference to the Security Council. Open a folder to read its brief.
          </Reveal>
        </div>

        <div className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:mt-24 xl:grid-cols-3">
          {COMMITTEES.map((c, i) => (
            <Reveal key={c.id} index={i % 3}>
              <Tilt degrees={5}>
                <motion.button
                  initial="rest" whileHover="reach" whileFocus="reach" animate="rest"
                  onClick={() => setOpen(c)}
                  className="group relative block h-[25rem] w-full pt-10 text-left"
                  aria-label={`${c.name}. Read the brief`}
                >
                  <motion.span
                    aria-hidden="true"
                    className="paper absolute inset-x-5 top-7 block h-40 py-4 pl-[9.5rem] pr-5 text-sm leading-snug text-brown"
                    variants={{ rest: { y: 12, rotate: 0 }, reach: { y: -26, rotate: -1.4 } }}
                    transition={{ duration: 0.55, ease: EASE }}
                  >
                    <span className="line-clamp-4">{c.about}</span>
                  </motion.span>
                  <span aria-hidden="true" className="absolute left-0 top-[4.1rem] block h-9 w-40 rounded-t-md" style={{ background: c.paper, clipPath: 'polygon(0 0, 84% 0, 100% 100%, 0 100%)' }} />
                  <span
                    className="absolute inset-x-0 bottom-0 top-[6.2rem] flex flex-col justify-between rounded-b-sm rounded-tr-md p-7 shadow-[0_26px_44px_-26px_rgba(56,42,35,0.65)]"
                    style={{ background: c.paper, color: c.ink }}
                  >
                    <span className="flex items-start justify-between gap-4">
                      <span className="mono text-sm">{c.code}</span>
                      <Emblem id={c.id} className="h-20 w-20" />
                    </span>
                    <span>
                      <span className="display block text-[2.3rem] leading-[1.02]">{c.name}</span>
                      <span className="mt-4 flex items-center justify-between gap-3 border-t border-current/30 pt-4 text-sm" style={{ borderColor: `${c.ink}55` }}>
                        <span>{c.level}</span>
                        <span>{data ? <><CountUp value={data[c.id].total} /> registered</> : ' '}</span>
                      </span>
                    </span>
                  </span>
                </motion.button>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>

      <Dialog open={Boolean(open)} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent className="max-w-2xl border-0 bg-antique p-0 text-espresso shadow-2xl">
          {open && (
            <>
              <div className="flex items-end justify-between gap-6 p-8 pb-7 sm:p-10" style={{ background: open.paper, color: open.ink }}>
                <div>
                  <p className="mono text-sm">{open.code}</p>
                  <DialogTitle className="display mt-3 text-5xl font-normal">{open.name}</DialogTitle>
                </div>
                <Emblem id={open.id} className="hidden h-28 w-28 sm:block" />
              </div>
              <div className="px-8 pb-9 sm:px-10">
                <DialogDescription className="text-lg leading-relaxed text-brown">{open.about}</DialogDescription>
                <dl className="mt-7 grid gap-5 border-t border-taupe pt-6 sm:grid-cols-[1fr_auto_auto] sm:gap-10">
                  <div><dt className="text-sm text-umber">On the agenda</dt><dd className="mt-1 text-lg">{open.agenda}</dd></div>
                  <div><dt className="text-sm text-umber">Level</dt><dd className="mt-1 text-lg">{open.level}</dd></div>
                  <div><dt className="text-sm text-umber">Registered</dt><dd className="mt-1 text-lg">{data ? data[open.id].total : '…'}</dd></div>
                </dl>
                <Link href={`/register?committee=${open.id}`} className="btn mt-9" onClick={() => setTimeout(() => setOpen(null), 450)}>
                  Register for {open.code} <ArrowRight className="arrow h-4 w-4" />
                </Link>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
