'use client'

import { motion } from 'framer-motion'

// Drawn for this site. They are not the official emblems of these bodies.
const PATHS = {
  unsc: ['M20 82 V48 A30 30 0 0 1 80 48 V82', 'M30 82 V48 A20 20 0 0 1 70 48 V82', 'M12 82 V48 A38 38 0 0 1 88 48 V82', 'M50 44 V82'],
  unga: ['M8 80 A42 42 0 0 1 92 80', 'M20 80 A30 30 0 0 1 80 80', 'M32 80 A18 18 0 0 1 68 80', 'M50 80 V30', 'M50 80 L20 50', 'M50 80 L80 50'],
  unhrc: ['M50 14 V86', 'M20 28 H80', 'M20 28 L8 58 H32 Z', 'M80 28 L68 58 H92 Z', 'M32 86 H68'],
  who: ['M40 14 H60 V40 H86 V60 H60 V86 H40 V60 H14 V40 H40 Z', 'M22 50 H38 L45 36 L55 66 L62 50 H78'],
  unep: ['M50 90 V34', 'M50 60 C22 60 16 38 16 22 C38 22 50 36 50 60', 'M50 48 C76 48 84 28 84 12 C62 12 50 26 50 48', 'M50 60 L28 34', 'M50 48 L72 24'],
  disec: ['M50 10 A40 40 0 0 1 90 50', 'M90 58 A40 40 0 0 1 14 66', 'M10 56 A40 40 0 0 1 42 11', 'M50 32 L64 56 H36 Z', 'M50 56 V72'],
}

export function Emblem({ id, className }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[id].map((d, i) => (
        <motion.path
          key={d} d={d}
          initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }}
          transition={{ duration: 1.2, delay: 0.25 + i * 0.1, ease: [0.65, 0, 0.35, 1] }}
        />
      ))}
    </svg>
  )
}
