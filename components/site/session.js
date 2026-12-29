'use client'

import { useCalm } from '@/components/motion/use-calm'
import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Words } from '@/components/motion'

// The usual order of business in a Model United Nations committee.
const STEPS = [
  { name: 'Roll call', text: 'The chair reads out every country. You raise your placard and answer “present” or “present and voting”.', Art: RollCall },
  { name: 'Opening speeches', text: 'Each delegation takes the podium for a minute or so and sets out its position.', Art: Podium },
  { name: 'Caucus', text: 'Formal debate pauses. Delegates leave their seats, find allies and start trading ideas.', Art: Caucus },
  { name: 'Draft resolution', text: 'Blocs turn those ideas into numbered clauses, then collect sponsors and signatures.', Art: Draft },
  { name: 'The vote', text: 'Placards go up one last time. If enough are in favour, the draft becomes a resolution.', Art: Vote },
]

export function Session() {
  const ref = useRef(null)
  const track = useRef(null)
  const reduced = useCalm()
  const [distance, setDistance] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.35 })
  const x = useTransform(smooth, [0, 1], [0, -distance])

  // Sideways only where there is room for it. Elsewhere the steps simply stack.
  useEffect(() => {
    const measure = () => {
      const wide = window.matchMedia('(min-width: 1024px) and (min-height: 560px)').matches
      setDistance(wide && !reduced ? Math.max(0, track.current.scrollWidth - window.innerWidth) : 0)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track.current)
    window.addEventListener('resize', measure)
    return () => { observer.disconnect(); window.removeEventListener('resize', measure) }
  }, [reduced])

  const sideways = distance > 0

  return (
    <section
      id="session"
      ref={ref}
      className="on-dark relative bg-espresso text-ivory"
      style={sideways ? { height: `calc(100vh + ${distance}px)` } : undefined}
    >
      <div className={sideways ? 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden' : 'py-24'}>
        <motion.div
          ref={track}
          style={{ x: sideways ? x : 0 }}
          className={`flex flex-col gap-16 px-[clamp(1.25rem,4.5vw,5.5rem)] ${reduced ? 'lg:grid lg:grid-cols-2' : 'lg:w-max lg:flex-row lg:items-center lg:gap-0'}`}
        >
          <div className="lg:w-[38rem] lg:pr-20">
            <Words as="h2" text="One session, five movements." className="display block text-[clamp(3rem,6.2vw,6.6rem)]" />
            <p className="mt-7 max-w-md text-lg leading-relaxed text-taupe">
              Every committee follows the same order. Knowing it is most of what a first-time delegate needs.
            </p>
          </div>
          {STEPS.map(({ name, text, Art }, i) => (
            <article key={name} className="relative lg:w-[36rem] lg:border-l lg:border-[#5e4a3f] lg:px-14">
              <Art />
              <h3 className="display mt-8 flex items-baseline gap-4 text-[clamp(2.4rem,4vw,4rem)]">
                <span className="mono text-base text-taupe">{i + 1}</span>{name}
              </h3>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-beige">{text}</p>
            </article>
          ))}
        </motion.div>
        {sideways && (
          <div className="absolute inset-x-[clamp(1.25rem,4.5vw,5.5rem)] bottom-12 h-px bg-[#5e4a3f]" aria-hidden="true">
            <motion.div className="h-px origin-left bg-terracotta" style={{ scaleX: smooth }} />
          </div>
        )}
      </div>
    </section>
  )
}

function Frame({ children }) {
  return (
    <motion.svg
      viewBox="0 0 420 250" className="h-auto w-full max-w-[29rem]" fill="none" stroke="#E6DACA" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      initial="off" whileInView="on" viewport={{ once: true, amount: 0.45 }}
    >
      {children}
    </motion.svg>
  )
}

const line = (delay = 0) => ({
  variants: { off: { pathLength: 0, opacity: 0 }, on: { pathLength: 1, opacity: 1, transition: { duration: 1.1, delay, ease: [0.65, 0, 0.35, 1], opacity: { duration: 0.01, delay } } } },
})
const pop = (delay, from = { y: 40, opacity: 0 }) => ({
  variants: { off: from, on: { y: 0, x: 0, scale: 1, opacity: 1, transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] } } },
})

function RollCall() {
  return (
    <Frame>
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.g key={i} {...pop(0.15 + i * 0.13, { y: 70, opacity: 0 })}>
          <rect x={18 + i * 80} y={[70, 40, 84, 28, 62][i]} width="64" height="40" fill={i === 3 ? '#B66E52' : '#4A352B'} />
          <path d={`M${50 + i * 80} ${[110, 80, 124, 68, 102][i]} V206`} />
        </motion.g>
      ))}
      <motion.path d="M4 208 H416" {...line(0)} />
    </Frame>
  )
}

function Podium() {
  return (
    <Frame>
      <motion.path d="M150 232 L164 122 H256 L270 232 Z" {...line(0)} />
      <motion.path d="M150 122 H270" {...line(0.3)} />
      <motion.path d="M210 122 C210 100 222 96 230 84" {...line(0.5)} />
      <motion.circle cx="234" cy="77" r="8" fill="#B66E52" {...pop(0.8, { scale: 0, opacity: 0 })} />
      {[26, 48, 70, 92].map((r, i) => (
        <motion.path key={r} d={`M${240 + r * 0.7} ${77 - r * 0.7} A${r} ${r} 0 0 1 ${240 + r * 0.7} ${77 + r * 0.7}`} stroke={i % 2 ? '#B5A596' : '#E6DACA'} {...line(0.9 + i * 0.14)} />
      ))}
      <motion.path d="M4 233 H416" {...line(0.1)} />
    </Frame>
  )
}

function Caucus() {
  const people = [[60, 70], [96, 176], [172, 60], [318, 58], [372, 134], [298, 200], [204, 206]]
  return (
    <Frame>
      {[[0, 2], [2, 1], [3, 4], [4, 5], [6, 1], [2, 3], [5, 6]].map(([a, b], i) => (
        <motion.path key={i} d={`M${people[a]} Q210 130 ${people[b]}`} stroke={i === 5 ? '#B66E52' : '#8C7768'} {...line(0.5 + i * 0.12)} />
      ))}
      {people.map(([cx, cy], i) => (
        <motion.circle key={i} cx={cx} cy={cy} r="15" fill={i % 3 === 0 ? '#777B5B' : '#4A352B'} {...pop(i * 0.08, { x: 210 - cx, y: 130 - cy, opacity: 0 })} />
      ))}
    </Frame>
  )
}

function Draft() {
  return (
    <Frame>
      <motion.path d="M112 14 H276 L310 48 V238 H112 Z" fill="#4A352B" {...line(0)} />
      <motion.path d="M276 14 V48 H310" {...line(0.4)} />
      {[72, 96, 120, 144, 168].map((y, i) => (
        <motion.g key={y}>
          <motion.path d={`M134 ${y} H140`} stroke="#B66E52" {...line(0.6 + i * 0.15)} />
          <motion.path d={`M154 ${y} H${[284, 262, 288, 240, 270][i]}`} {...line(0.65 + i * 0.15)} />
        </motion.g>
      ))}
      <motion.path d="M196 212 C206 186 214 224 224 204 S240 196 248 210 S272 206 286 200" stroke="#B66E52" strokeWidth="2.2" {...line(1.5)} />
    </Frame>
  )
}

function Vote() {
  return (
    <Frame>
      {Array.from({ length: 24 }, (_, i) => {
        const row = Math.floor(i / 8)
        const against = [3, 9, 14, 20, 23].includes(i)
        return (
          <motion.rect
            key={i} x={22 + (i % 8) * 48} y={34 + row * 62} width="34" height="22"
            fill={against ? '#382A23' : '#777B5B'} {...pop(0.1 + i * 0.045, { y: 26, opacity: 0 })}
          />
        )
      })}
      <motion.path d="M22 226 H398" stroke="#8C7768" {...line(1)} />
      <motion.path d="M22 226 H320" stroke="#B66E52" strokeWidth="4" {...line(1.3)} />
    </Frame>
  )
}
