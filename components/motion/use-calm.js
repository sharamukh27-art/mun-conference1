'use client'

import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'
const subscribe = (notify) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

/** True when the visitor has asked for less motion. Always false on the server, so the first render matches. */
export const useCalm = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
