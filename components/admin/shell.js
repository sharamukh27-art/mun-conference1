'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ExternalLink, LayoutDashboard, LogOut, Table2, Users } from 'lucide-react'
import { Toaster } from '@/components/ui/toaster'
import { request } from '@/lib/client'
import { SPRING } from '@/lib/motion'
import { EVENT } from '@/lib/site'
import { cn } from '@/lib/utils'
import { useRegistrations } from './use-registrations'

const ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/delegates', label: 'Delegates', icon: Users },
  { href: '/admin/committees', label: 'Allocation', icon: Table2 },
]

export function AdminShell({ children }) {
  const pathname = usePathname()
  const [narrow, setNarrow] = useState(false)
  const { data } = useRegistrations()
  const pending = data?.filter((r) => r.status === 'pending').length ?? 0

  const signOut = async () => {
    await request('/api/session', { method: 'DELETE' }).catch(() => undefined)
    window.location.assign('/')
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-ivory lg:flex-row">
      <motion.aside
        initial={false}
        style={{ '--side': narrow ? '5.25rem' : '16.5rem' }}
        className="on-dark relative z-20 flex flex-none items-center gap-2 bg-espresso px-4 text-ivory transition-[width] duration-500 ease-out max-lg:h-16 lg:w-[var(--side)] lg:flex-col lg:items-stretch lg:gap-0 lg:px-4 lg:py-7"
      >
        <Link href="/" className="display hidden h-16 overflow-hidden whitespace-nowrap px-3 text-2xl lg:block" aria-label="Public site">
          {narrow ? 'MUN' : <>Model United<br />Nations <span className="italic text-[#E0A48B]">{EVENT.year}</span></>}
        </Link>
        <nav aria-label="Dashboards" className="flex gap-1 lg:mt-10 lg:flex-col">
          {ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <Link
                key={href} href={href} data-quiet title={narrow ? label : undefined} aria-current={active ? 'page' : undefined}
                className={cn('group relative flex h-12 items-center gap-3.5 overflow-hidden whitespace-nowrap px-3.5 transition-colors', active ? 'text-espresso' : 'text-beige hover:text-white')}
              >
                {active && <motion.span layoutId="admin-nav" className="absolute inset-0 bg-ivory" transition={SPRING} />}
                <Icon className="relative h-5 w-5 flex-none transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-5deg]" strokeWidth={1.6} />
                <span className={cn('relative max-sm:sr-only', narrow && 'lg:sr-only')}>{label}</span>
                <AnimatePresence>
                  {href === '/admin/delegates' && pending > 0 && (
                    <motion.span
                      key={pending} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING}
                      className={cn('relative ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-rust px-1.5 text-xs font-medium text-white', narrow && 'lg:absolute lg:right-1 lg:top-0.5 lg:h-5 lg:min-w-5')}
                      aria-label={`${pending} waiting for review`}
                    >
                      {pending}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            )
          })}
        </nav>
        <div className="ml-auto flex lg:ml-0 lg:mt-auto lg:flex-col">
          <Link href="/" className="flex h-11 items-center gap-3.5 overflow-hidden whitespace-nowrap px-3.5 text-beige transition-colors hover:text-white max-lg:hidden">
            <ExternalLink className="h-5 w-5 flex-none" strokeWidth={1.6} /><span className={narrow ? 'sr-only' : ''}>Public site</span>
          </Link>
          <button onClick={signOut} className="flex h-11 items-center gap-3.5 overflow-hidden whitespace-nowrap px-3.5 text-beige transition-colors hover:text-white">
            <LogOut className="h-5 w-5 flex-none" strokeWidth={1.6} /><span className={cn('max-sm:sr-only', narrow && 'lg:sr-only')}>Sign out</span>
          </button>
        </div>
        <button
          onClick={() => setNarrow(!narrow)} aria-label={narrow ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3.5 top-24 hidden h-7 w-7 place-items-center rounded-full border border-taupe bg-antique text-espresso lg:grid"
        >
          <ChevronLeft className={cn('h-4 w-4 transition-transform duration-500', narrow && 'rotate-180')} />
        </button>
      </motion.aside>
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">{children}</main>
      <Toaster />
    </div>
  )
}
