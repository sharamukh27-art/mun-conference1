'use client'

import { useCalm } from '@/components/motion/use-calm'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

const ROWS = [
  ['India', 'Brazil', 'Kenya', 'Norway', 'Japan', 'Mexico', 'Egypt', 'Canada', 'Ghana', 'France'],
  ['South Africa', 'Vietnam', 'Argentina', 'Germany', 'Indonesia', 'Jamaica', 'Jordan', 'New Zealand', 'Peru', 'Nepal'],
]

/** Two rows of delegate placards that drift by themselves and get pushed along by scrolling. */
export function Placards() {
  const ref = useRef(null)
  const reduced = useCalm()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const left = useTransform(scrollYProgress, [0, 1], reduced ? ['-4%', '-4%'] : ['2%', '-14%'])
  const right = useTransform(scrollYProgress, [0, 1], reduced ? ['-4%', '-4%'] : ['-14%', '2%'])

  return (
    <div ref={ref} aria-hidden="true" className="relative overflow-hidden bg-olive py-14 lg:py-20">
      {ROWS.map((row, i) => (
        <motion.div key={i} style={{ x: i ? right : left }} className={i ? 'mt-7' : ''}>
          <div className="slide-row flex w-max gap-7" data-reverse={i === 1} style={{ '--speed': i ? '110s' : '95s' }}>
            {[...row, ...row, ...row, ...row].map((name, k) => (
              <span key={k} className="placard text-[clamp(2rem,4.4vw,4.6rem)]" style={{ transform: `rotate(${((k * 7) % 5) - 2}deg)` }}>
                {name}
              </span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
