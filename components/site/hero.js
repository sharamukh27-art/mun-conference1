'use client'

import { useCalm } from '@/components/motion/use-calm'
import { useRef } from 'react'
import Link from 'next/link'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { CountUp, Magnetic, Words } from '@/components/motion'
import { Globe } from '@/components/motion/globe'
import { COMMITTEES } from '@/lib/committees'
import { EASE } from '@/lib/motion'
import { EVENT, TBA } from '@/lib/site'

const enter = (delay) => ({
  initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: EASE, delay },
})

export function Hero() {
  const ref = useRef(null)
  const reduced = useCalm()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const globeY = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['0%', '10%'])
  const globeScale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [1, 1.18])
  const titleY = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['0%', '-22%'])

  const facts = [
    { value: COMMITTEES.length, label: 'committees' },
    { value: EVENT.days, label: 'days' },
    { value: EVENT.expectedDelegates, suffix: '+', label: 'delegates expected' },
    { value: EVENT.expectedCountries, suffix: '+', label: 'countries on the floor' },
  ]

  return (
    <section ref={ref} className="relative overflow-hidden">
      <motion.div
        style={{ y: globeY, scale: globeScale }}
        className="absolute right-[-46vw] top-[3rem] w-[112vw] opacity-30 sm:opacity-70 lg:right-[-7vw] lg:top-[-1.5rem] lg:w-[min(61vw,124svh)] lg:opacity-100"
      >
        <Globe />
      </motion.div>

      <div className="wrap pointer-events-none relative flex min-h-[100svh] flex-col justify-end pb-8 pt-28 [&_a]:pointer-events-auto">
        <motion.div style={{ y: titleY }}>
          <h1 className="display text-[clamp(4rem,min(12.2vw,20.5svh),14rem)] leading-[0.84]">
            <Words onLoad text="Model" className="block" delay={0.1} />
            <Words onLoad text="United" className="block lg:pl-[0.62em]" delay={0.22} />
            <Words onLoad text="Nations" className="block italic text-rust" delay={0.34} />
          </h1>
        </motion.div>
        <div className="mt-9 grid items-end gap-8 lg:grid-cols-[minmax(0,31rem)_1fr]">
          <motion.p {...enter(0.75)} className="max-w-lg text-lg leading-relaxed text-brown lg:text-xl">
            For {EVENT.days} days you speak for a country, not for yourself. Argue its case, find allies and write the
            resolution the room can agree on.
          </motion.p>
          <motion.div {...enter(0.88)} className="flex flex-wrap items-center gap-4">
            <Magnetic><Link href="/register" className="btn">Register as a delegate <ArrowRight className="arrow h-4 w-4" /></Link></Magnetic>
            <Link href="/#committees" className="btn btn-line bg-ivory">See the committees</Link>
          </motion.div>
        </div>
        <motion.dl {...enter(1.05)} className="mt-10 grid grid-cols-2 gap-y-6 border-t border-taupe pt-5 md:grid-cols-4 xl:grid-cols-[repeat(4,auto)_1fr] xl:gap-x-14">
          {facts.map((fact) => (
            <div key={fact.label} className="flex items-baseline gap-2.5">
              <dd className="display order-first text-4xl"><CountUp value={fact.value} suffix={fact.suffix} /></dd>
              <dt className="text-sm text-umber">{fact.label}</dt>
            </div>
          ))}
          <div className="col-span-2 hidden w-fit items-center gap-3 justify-self-end bg-ivory px-3 py-1 text-sm text-umber xl:col-span-1 xl:flex">
            {EVENT.dates || `Dates: ${TBA.toLowerCase()}`}
            <ArrowDown className="drift h-4 w-4" style={{ '--dx': '0px', '--dy': '7px', '--speed': '1.1s' }} aria-hidden="true" />
          </div>
        </motion.dl>
      </div>
    </section>
  )
}
