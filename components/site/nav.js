'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'
import { DURATION, EASE, SPRING } from '@/lib/motion'
import { EVENT } from '@/lib/site'
import { cn } from '@/lib/utils'

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'session', label: 'How it works' },
  { id: 'committees', label: 'Committees' },
]

export function SiteNav() {
  const pathname = usePathname()
  const { scrollY } = useScroll()
  const [raised, setRaised] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('')
  const [hovered, setHovered] = useState('')

  useMotionValueEvent(scrollY, 'change', (y) => {
    const previous = scrollY.getPrevious() ?? 0
    setRaised(y > 40)
    if (Math.abs(y - previous) > 4) setHidden(y > previous && y > 500)
  })

  useEffect(() => {
    setCurrent('')
    setOpen(false)
    if (pathname !== '/') return
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) setCurrent(entry.target.id)
        else setCurrent((id) => (id === entry.target.id ? '' : id))
      }),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    LINKS.forEach(({ id }) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })
    return () => observer.disconnect()
  }, [pathname])

  const marked = hovered || current

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      animate={{ y: hidden && !open ? '-110%' : 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      onFocus={() => setHidden(false)}
    >
      <div className={cn('transition-[background-color,border-color] duration-500 border-b', raised || open ? 'border-[#d9cbb9] bg-ivory' : 'border-transparent')}>
        <div className="wrap flex h-20 items-center justify-between gap-6">
          <Link href="/" className="display text-[1.65rem] leading-none">
            Model United Nations <span className="italic text-rust">{EVENT.year}</span>
          </Link>
          <nav className="hidden items-center lg:flex" aria-label="Main" onPointerLeave={() => setHovered('')}>
            {LINKS.map(({ id, label }) => (
              <Link
                key={id}
                href={`/#${id}`}
                onPointerEnter={() => setHovered(id)}
                aria-current={current === id ? 'true' : undefined}
                className="relative px-5 py-3 text-[0.9375rem]"
              >
                {marked === id && (
                  <motion.span layoutId="site-nav" className="absolute inset-x-5 bottom-2 h-px bg-rust" transition={SPRING} />
                )}
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/register" className="btn hidden min-h-[2.75rem] sm:inline-flex">
              Register <ArrowRight className="arrow h-4 w-4" />
            </Link>
            <button className="grid h-11 w-11 place-items-center lg:hidden" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Menu"
            className="overflow-hidden border-b border-[#d9cbb9] bg-ivory lg:hidden"
            initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            transition={{ duration: DURATION.base, ease: EASE }}
          >
            <div className="wrap flex flex-col gap-1 py-5">
              {[...LINKS.map((l) => ({ href: `/#${l.id}`, label: l.label })), { href: '/register', label: 'Register' }].map((item, i) => (
                <motion.div key={item.href} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05, ease: EASE }}>
                  <Link href={item.href} onClick={() => setOpen(false)} className="display block py-2 text-4xl">{item.label}</Link>
                </motion.div>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
