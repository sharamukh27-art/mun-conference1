'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

const CLOSE_MS = 420
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * A sheet of paper that slides over the page and away again when moving between routes.
 * It only covers ordinary clicks on internal links, so back, forward, new tabs and
 * in-page anchors keep working the way the browser intends.
 */
export function PageCurtain() {
  const router = useRouter()
  const pathname = usePathname()
  const pathRef = useRef(pathname)
  const [phase, setPhase] = useState('idle')
  const timers = useRef([])

  const later = useCallback((run, ms) => { timers.current.push(setTimeout(run, ms)) }, [])

  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest?.('a[href]')
      if (!link || link.target || link.hasAttribute('download') || 'quiet' in link.dataset) return
      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === pathRef.current) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      event.preventDefault()
      event.stopPropagation()
      const href = url.pathname + url.search + url.hash
      router.prefetch(href)
      timers.current.forEach(clearTimeout)
      setPhase('closing')
      later(() => router.push(href), CLOSE_MS)
      later(() => setPhase('idle'), 9000)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [router, later])

  useIsoLayoutEffect(() => {
    if (pathRef.current === pathname) return
    pathRef.current = pathname
    setPhase((current) => (current === 'closing' ? 'opening' : 'idle'))
    timers.current.forEach(clearTimeout)
    later(() => setPhase('idle'), 900)
  }, [pathname, later])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  return <div className="curtain" data-phase={phase} aria-hidden="true"><span className="display">Model United Nations</span></div>
}
