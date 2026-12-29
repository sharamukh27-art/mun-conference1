'use client'

import { motion } from 'framer-motion'
import { EASE } from '@/lib/motion'

/** Each dashboard slides in as it is opened. The sidebar stays where it is. */
export default function AdminTemplate({ children }) {
  return (
    <motion.div initial={{ opacity: 0, x: 36 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: EASE }} className="min-h-full">
      {children}
    </motion.div>
  )
}
