/** One place for the timing of every animation on the site. */
export const EASE = [0.22, 1, 0.36, 1]
export const EASE_IN_OUT = [0.76, 0, 0.24, 1]
export const DURATION = { quick: 0.25, base: 0.6, slow: 1.05, chart: 1300 }
export const STAGGER = 0.07
export const SPRING = { type: 'spring', stiffness: 380, damping: 34 }
export const SOFT_SPRING = { stiffness: 120, damping: 18, mass: 0.4 }

export const rise = {
  hidden: { opacity: 0, y: 32 },
  shown: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE, delay: i * STAGGER } }),
}
export const IN_VIEW = { once: true, margin: '0px 0px -12% 0px' }
