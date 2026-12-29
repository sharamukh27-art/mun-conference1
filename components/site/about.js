'use client'

import { useCalm } from '@/components/motion/use-calm'
import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { Parallax, Reveal } from '@/components/motion'
import { EASE, SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'

const STATEMENT =
  'In a Model United Nations conference, students become diplomats. Each delegate is given a country, studies where it stands, and defends that position in debate, even when they disagree with it themselves.'

const SKILLS = [
  { name: 'Leadership', detail: 'Bring a divided room towards one text, and keep a bloc together when the vote is close.' },
  { name: 'Negotiation', detail: 'Give up what matters less to win what matters most, and put it in words both sides accept.' },
  { name: 'Research', detail: 'Learn a country’s policy, its history and its limits well enough to answer for it on the spot.' },
  { name: 'Public speaking', detail: 'Make a point in sixty seconds, in front of people who are ready to disagree.' },
  { name: 'A wider network', detail: 'Meet delegates from other colleges and cities, first as rivals and then as co-sponsors.' },
  { name: 'A certificate', detail: 'Leave with proof of your participation to use in applications.' },
]

function Word({ progress, range, children }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return <motion.span style={{ opacity }}>{children} </motion.span>
}

export function About() {
  const ref = useRef(null)
  const reduced = useCalm()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 82%', 'end 48%'] })
  const words = STATEMENT.split(' ')
  const [active, setActive] = useState(0)

  return (
    <section id="about" className="relative overflow-hidden bg-antique py-28 lg:py-44">
      <Parallax distance={130} className="pointer-events-none absolute right-[-9rem] top-16 hidden lg:block">
        <svg width="460" height="460" viewBox="0 0 460 460" fill="none" stroke="#B5A596" aria-hidden="true">
          {[60, 100, 140, 180, 220].map((r) => <circle key={r} cx="230" cy="230" r={r} strokeDasharray={r % 40 ? '2 7' : undefined} />)}
        </svg>
      </Parallax>
      <div className="wrap relative">
        <p ref={ref} className="display max-w-[21ch] text-[clamp(2.1rem,4.9vw,5.4rem)] leading-[1.06] sm:max-w-[25ch]">
          {reduced ? STATEMENT : words.map((word, i) => (
            <Word key={i} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 3) / words.length)]}>{word}</Word>
          ))}
        </p>

        <div className="mt-28 grid gap-12 lg:mt-40 lg:grid-cols-[1fr_minmax(20rem,30rem)] lg:gap-20">
          <div>
            <h2 className="mb-6 text-lg text-umber">What you take home</h2>
            <ul>
              {SKILLS.map((skill, i) => (
                <Reveal as="li" key={skill.name} index={i * 0.6}>
                  <button
                    className="group relative w-full border-b border-taupe py-4 text-left"
                    aria-pressed={active === i}
                    onPointerEnter={(event) => event.pointerType !== 'touch' && setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                  >
                    <span className={cn('display block text-[clamp(2.2rem,4.7vw,4.8rem)] leading-none transition-[transform,color] duration-500 ease-out', active === i ? 'translate-x-3 italic text-rust lg:translate-x-8' : 'text-espresso')}>
                      {skill.name}
                    </span>
                    {active === i && <motion.span layoutId="skill-line" className="absolute inset-x-0 bottom-[-1px] h-0.5 bg-rust" transition={SPRING} />}
                    <span className="lg:hidden">
                      <AnimatePresence initial={false}>
                        {active === i && (
                          <motion.span className="block overflow-hidden text-brown" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                            <span className="block pt-3">{skill.detail}</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                </Reveal>
              ))}
            </ul>
          </div>
          <div className="hidden lg:block">
            <div className="sticky top-32">
              <div className="paper relative min-h-[24rem] overflow-hidden px-9 py-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }}
                    transition={{ duration: 0.32, ease: EASE }}
                  >
                    <SkillDrawing index={active} />
                    <p className="mt-9 text-xl leading-relaxed text-brown">{SKILLS[active].detail}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const DRAWINGS = [
  ['M10 96 C60 96 70 30 120 30 S180 96 230 96', 'M120 30 V8', 'M120 8 L150 17 L120 26'],
  ['M14 70 C50 20 90 20 120 62', 'M226 70 C190 120 150 120 120 62', 'M108 50 L120 62 L106 72'],
  ['M20 100 V24 C50 12 90 12 120 28 C150 12 190 12 220 24 V100 C190 88 150 88 120 104 C90 88 50 88 20 100', 'M120 28 V104', 'M40 46 C60 40 85 42 100 50', 'M40 64 C60 58 85 60 100 68'],
  ['M30 78 H64 L98 100 V22 L64 44 H30 Z', 'M122 46 C132 56 132 68 122 78', 'M144 32 C164 50 164 74 144 92', 'M168 18 C200 44 200 80 168 106'],
  ['M40 60 L110 24 L190 44 L216 92 L128 100 L40 60', 'M110 24 L128 100', 'M190 44 L128 100', 'M40 60 L190 44'],
  ['M30 16 H210 V92 H30 Z', 'M56 40 H150', 'M56 56 H128', 'M176 84 m-17 0 a17 17 0 1 0 34 0 a17 17 0 1 0 -34 0', 'M166 98 V118 L176 111 L186 118 V98'],
]

function SkillDrawing({ index }) {
  return (
    <svg viewBox="0 0 240 122" className="w-full" fill="none" stroke="#382A23" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {DRAWINGS[index].map((d, i) => (
        <motion.path key={d} d={d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: i * 0.12, ease: EASE }} stroke={i === 0 ? '#96492F' : undefined} />
      ))}
    </svg>
  )
}
