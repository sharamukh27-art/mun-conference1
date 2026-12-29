'use client'

import { useEffect, useRef } from 'react'
import { LAND } from '@/lib/land'
import { cn } from '@/lib/utils'

const RAD = Math.PI / 180
const TILT = 20 * RAD
const SPEED = 5.5 // degrees a second

// The four cities that host the main offices of the United Nations.
const OFFICES = [
  { name: 'New York', lat: 40.75, lon: -73.97 },
  { name: 'Geneva', lat: 46.23, lon: 6.14 },
  { name: 'Vienna', lat: 48.23, lon: 16.42 },
  { name: 'Nairobi', lat: -1.23, lon: 36.82 },
]
const ROUTES = [[0, 1], [0, 3], [1, 3], [2, 3], [0, 2]]

const toVector = ({ lat, lon }) => [
  Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD),
]

// Points are worked out once. Each frame only has to turn them.
function prepare() {
  const land = []
  LAND.forEach((runs, row) => {
    const lat = (-80 + row * 2.5) * RAD
    for (let i = 0; i < runs.length; i += 2) {
      const points = []
      for (let lon = runs[i]; ; lon = Math.min(lon + 3, runs[i + 1])) {
        points.push(Math.cos(lat) * Math.sin(lon * RAD), Math.sin(lat), Math.cos(lat) * Math.cos(lon * RAD))
        if (lon >= runs[i + 1]) break
      }
      land.push(points)
    }
  })
  const sea = []
  for (let lat = -80; lat <= 80; lat += 5) {
    const points = []
    for (let lon = 0; lon <= 360; lon += 6) points.push(...toVector({ lat, lon }))
    sea.push(points)
  }
  const meridians = []
  for (let lon = 0; lon < 360; lon += 30) {
    const points = []
    for (let lat = -80; lat <= 80; lat += 5) points.push(...toVector({ lat, lon }))
    meridians.push(points)
  }
  const routes = ROUTES.map(([a, b]) => {
    const from = toVector(OFFICES[a])
    const to = toVector(OFFICES[b])
    const angle = Math.acos(from[0] * to[0] + from[1] * to[1] + from[2] * to[2])
    const points = []
    for (let i = 0; i <= 48; i++) {
      const t = i / 48
      const p = Math.sin((1 - t) * angle) / Math.sin(angle)
      const q = Math.sin(t * angle) / Math.sin(angle)
      const lift = 1 + Math.sin(t * Math.PI) * angle * 0.16
      points.push(...[0, 1, 2].map((k) => (from[k] * p + to[k] * q) * lift))
    }
    return points
  })
  return { land, sea, meridians, routes, offices: OFFICES.map(toVector) }
}

/** A globe drawn like a banknote engraving: land is heavy line, sea is fine line. Drag to turn it. */
export function Globe({ className, ink = '#382A23', accent = '#A9583C', label = true }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const shape = prepare()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let size = 0, turn = -20, velocity = 0, time = 0, last = 0, frame = 0, grown = reduced ? 1 : 0
    let dragging = false, lastX = 0
    const font = getComputedStyle(canvas).fontFamily

    const draw = () => {
      const c = size / 2
      const R = size * 0.4 * (0.9 + 0.1 * grown)
      const sinT = Math.sin(TILT), cosT = Math.cos(TILT)
      const sinR = Math.sin(turn * RAD), cosR = Math.cos(turn * RAD)
      const out = [0, 0, 0]
      const project = (points, i) => {
        const x = points[i] * cosR + points[i + 2] * sinR
        const z = points[i + 2] * cosR - points[i] * sinR
        const y = points[i + 1]
        out[0] = c + x * R
        out[1] = c - (y * cosT - z * sinT) * R
        out[2] = y * sinT + z * cosT
        return out
      }
      const trace = (points) => {
        let pen = false
        for (let i = 0; i < points.length; i += 3) {
          const [x, y, z] = project(points, i)
          if (z < 0) { pen = false; continue }
          if (pen) ctx.lineTo(x, y)
          else ctx.moveTo(x, y)
          pen = true
        }
      }

      ctx.clearRect(0, 0, size, size)
      ctx.lineCap = 'round'
      ctx.strokeStyle = ink

      // Brass ring with degree marks, turning against the globe.
      ctx.globalAlpha = 0.55 * grown
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let i = 0; i < 120; i++) {
        const angle = (i / 120) * Math.PI * 2 - turn * RAD * 0.35
        const inner = size * (i % 10 === 0 ? 0.449 : 0.459)
        ctx.moveTo(c + Math.cos(angle) * inner, c + Math.sin(angle) * inner)
        ctx.lineTo(c + Math.cos(angle) * size * 0.468, c + Math.sin(angle) * size * 0.468)
      }
      ctx.moveTo(c + size * 0.475, c)
      ctx.arc(c, c, size * 0.475, 0, Math.PI * 2)
      ctx.stroke()

      ctx.globalAlpha = 0.2 * grown
      ctx.lineWidth = 0.7
      ctx.beginPath()
      shape.sea.forEach(trace)
      shape.meridians.forEach(trace)
      ctx.stroke()

      ctx.globalAlpha = 0.9 * grown
      ctx.lineWidth = Math.max(1.3, size / 330)
      ctx.beginPath()
      shape.land.forEach(trace)
      ctx.stroke()

      // Shade away from the light, the way an engraver would.
      const shade = ctx.createRadialGradient(c - R * 0.4, c - R * 0.45, R * 0.2, c, c, R)
      shade.addColorStop(0, `${ink}00`)
      shade.addColorStop(0.72, `${ink}0d`)
      shade.addColorStop(1, `${ink}47`)
      ctx.fillStyle = shade
      ctx.beginPath()
      ctx.arc(c, c, R, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = grown
      ctx.lineWidth = 1.4
      ctx.stroke()

      ctx.strokeStyle = accent
      ctx.fillStyle = accent
      ctx.lineWidth = 1.7
      shape.routes.forEach((points, k) => {
        const progress = reduced ? 1 : Math.min(1, Math.max(0, (time - 1 - k * 0.45) / 1.6))
        const count = Math.floor((points.length / 3) * progress) * 3
        if (count > 3) {
          ctx.globalAlpha = 0.85
          ctx.beginPath()
          trace(points.slice(0, count))
          ctx.stroke()
        }
        if (progress === 1 && !reduced) {
          const i = Math.floor(((time * 0.16 + k * 0.23) % 1) * (points.length / 3 - 1)) * 3
          const [x, y, z] = project(points, i)
          if (z > 0) { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill() }
        }
      })
      ctx.font = `${Math.max(11, size / 52)}px ${font}`
      ctx.textBaseline = 'middle'
      shape.offices.forEach((point, k) => {
        const [x, y, z] = project(point, 0)
        if (z < 0.05) return
        ctx.globalAlpha = Math.min(1, z * 4) * grown
        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.arc(x, y, 4, 0, Math.PI * 2)
        ctx.fill()
        if (!label) return
        // Geneva and Vienna are close together, so one sits on each side.
        const name = OFFICES[k].name
        const left = name === 'Geneva' || name === 'New York'
        const width = ctx.measureText(name).width
        const tx = left ? x - width - 12 : x + 12
        ctx.fillStyle = '#FAF8F2'
        ctx.fillRect(tx - 5, y - 10, width + 10, 20)
        ctx.fillStyle = ink
        ctx.fillText(name, tx, y + 1)
      })
      ctx.globalAlpha = 1
    }

    const loop = (now) => {
      frame = requestAnimationFrame(loop)
      const dt = Math.min((now - (last || now)) / 1000, 0.05)
      last = now
      time += dt
      grown = Math.min(1, grown + dt * 0.9)
      if (!dragging) {
        turn += (SPEED + velocity) * dt
        velocity *= Math.exp(-dt * 2.2)
      }
      draw()
    }

    const resize = new ResizeObserver(() => {
      size = canvas.clientWidth
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = canvas.height = Math.round(size * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (size) draw()
    })
    resize.observe(canvas)
    // Nothing runs while the globe is off screen.
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      last = 0
      if (entry.isIntersecting && !reduced) frame = requestAnimationFrame(loop)
    })
    visible.observe(canvas)

    const down = (event) => {
      dragging = true
      lastX = event.clientX
      velocity = 0
      canvas.setPointerCapture(event.pointerId)
    }
    const move = (event) => {
      if (!dragging) return
      const delta = ((event.clientX - lastX) / size) * 140
      lastX = event.clientX
      turn += delta
      velocity = delta * 40
      if (reduced) draw()
    }
    const up = () => { dragging = false }
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      visible.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
    }
  }, [ink, accent, label])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Turning globe marking the United Nations offices in New York, Geneva, Vienna and Nairobi"
      className={cn('mono aspect-square w-full cursor-grab touch-pan-y active:cursor-grabbing', className)}
    />
  )
}
