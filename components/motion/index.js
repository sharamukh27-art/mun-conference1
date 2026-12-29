'use client'

import { useCalm } from '@/components/motion/use-calm'
import { useEffect, useRef, useState } from 'react'
import {
  animate, motion, useInView, useMotionValue, useScroll, useSpring, useTransform,
} from 'framer-motion'
import { DURATION, EASE, IN_VIEW, SOFT_SPRING, STAGGER, rise } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Rises into place the first time it is scrolled to. */
export function Reveal({ index = 0, className, children, as = 'div', ...props }) {
  const Tag = motion[as]
  return (
    <Tag className={className} variants={rise} custom={index} initial="hidden" whileInView="shown" viewport={IN_VIEW} {...props}>
      {children}
    </Tag>
  )
}

/** Each word slides up from behind a mask. Screen readers get the plain sentence. */
export function Words({ text, as = 'span', className, delay = 0, onLoad = false }) {
  const Tag = as
  const trigger = onLoad ? { animate: 'shown' } : { whileInView: 'shown', viewport: IN_VIEW }
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden="true" initial="hidden" {...trigger}>
        {text.split(' ').map((word, i) => (
          <span key={i} className="word-mask">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: '112%', rotate: 4 },
                shown: { y: 0, rotate: 0, transition: { duration: DURATION.slow, ease: EASE, delay: delay + i * STAGGER } },
              }}
            >
              {word}
            </motion.span>
            {' '}
          </span>
        ))}
      </motion.span>
    </Tag>
  )
}

/** Leans towards the pointer, for the few buttons that matter most. */
export function Magnetic({ children, className, strength = 0.25 }) {
  const x = useSpring(0, SOFT_SPRING)
  const y = useSpring(0, SOFT_SPRING)
  const reduced = useCalm()
  return (
    <motion.div
      className={cn('inline-block', className)}
      style={{ x, y }}
      onPointerMove={(event) => {
        if (reduced || event.pointerType === 'touch') return
        const box = event.currentTarget.getBoundingClientRect()
        x.set((event.clientX - box.left - box.width / 2) * strength)
        y.set((event.clientY - box.top - box.height / 2) * strength)
      }}
      onPointerLeave={() => { x.set(0); y.set(0) }}
    >
      {children}
    </motion.div>
  )
}

/** Tilts a card by a few degrees under the pointer. */
export function Tilt({ children, className, degrees = 7 }) {
  const rotateX = useSpring(0, SOFT_SPRING)
  const rotateY = useSpring(0, SOFT_SPRING)
  const reduced = useCalm()
  return (
    <motion.div
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 1100 }}
      onPointerMove={(event) => {
        if (reduced || event.pointerType === 'touch') return
        const box = event.currentTarget.getBoundingClientRect()
        rotateY.set(((event.clientX - box.left) / box.width - 0.5) * degrees)
        rotateX.set(((event.clientY - box.top) / box.height - 0.5) * -degrees)
      }}
      onPointerLeave={() => { rotateX.set(0); rotateY.set(0) }}
    >
      {children}
    </motion.div>
  )
}

/** Drifts at its own speed while the page scrolls. Positive numbers lag behind. */
export function Parallax({ children, className, distance = 80 }) {
  const ref = useRef(null)
  const reduced = useCalm()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [distance, -distance])
  return <div ref={ref} className={className}><motion.div style={{ y }}>{children}</motion.div></div>
}

/** Counts from the last value to the new one, so live data moves instead of jumping. */
export function CountUp({ value, suffix = '', className }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const reduced = useCalm()
  const number = useMotionValue(0)
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduced) { setShown(value); return }
    const controls = animate(number, value, {
      duration: 1.4, ease: EASE, onUpdate: (latest) => setShown(Math.round(latest)),
    })
    return () => controls.stop()
  }, [inView, value, reduced, number])

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      <span aria-hidden="true">{shown}{suffix}</span>
      <span className="sr-only">{value}{suffix}</span>
    </span>
  )
}
