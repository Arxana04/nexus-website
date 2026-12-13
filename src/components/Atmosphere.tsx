import { useEffect, useRef } from 'react'
import { usePageVisible, useReducedMotion } from '../hooks'
import { binaryValue } from './binary'

const clusters = [
  { x: .12, y: .22, scale: 1, points: [[-52, 27], [-30, -10], [8, -15], [27, 13], [63, 5], [78, -26]], edges: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5]] },
  { x: .36, y: .8, scale: .84, points: [[-70, 13], [-34, 3], [-6, -27], [17, -2], [60, -11], [27, 30]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5]] },
  { x: .78, y: .17, scale: 1, points: [[-55, -26], [-26, 4], [8, -8], [42, -13], [71, 22], [18, 30]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 4]] },
  { x: .95, y: .72, scale: .9, points: [[-72, 31], [-38, -12], [-7, 12], [18, -20], [46, -5]], edges: [[0, 1], [1, 2], [1, 3], [2, 3], [3, 4]] },
  { x: .55, y: .39, scale: .6, points: [[-45, 20], [-16, -9], [15, -13], [26, 19], [54, 37]], edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
]

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function Atmosphere() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()
  const visible = usePageVisible()

  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext('2d')
    if (!element || !ctx) return

    const random = seededRandom(1526)
    const stars = Array.from({ length: 345 }, () => ({ x: random(), y: random(), size: random(), depth: random(), phase: random() * Math.PI * 2 }))
    const digits = Array.from({ length: 34 }, () => ({
      x: random(), y: random(), phase: random(),
    }))
    const started = performance.now()
    let width = 0
    let height = 0
    let timer = 0
    let lastFrame = -Infinity
    let x = 0
    let y = 0

    function draw(time: number) {
      if (!ctx) return
      const t = reducedMotion ? 0 : Math.max(0, time - started) / 1000
      const scroll = reducedMotion ? 0 : window.scrollY
      const compact = width <= 760
      const parallax = reducedMotion ? 0 : scroll % (height * 4)

      ctx.clearRect(0, 0, width, height)
      const starCount = compact ? 148 : stars.length
      for (let index = 0; index < starCount; index++) {
        const star = stars[index]
        const sx = star.x * width + x * star.depth * 8
        const sy = (star.y * height - parallax * star.depth * .09 + height) % height + y * star.depth * 6
        const alpha = .12 + star.size * .4 + Math.sin(t * .9 + star.phase) * .09
        ctx.fillStyle = `rgba(220,231,251,${alpha})`
        ctx.beginPath()
        ctx.arc(sx, sy, .28 + star.size ** 5 * 1.03, 0, Math.PI * 2)
        ctx.fill()
      }

      const prominence = Math.min(1, scroll / Math.max(1, height)) * .1
      for (const [index, cluster] of clusters.entries()) {
        const scale = cluster.scale * (compact ? .57 : 1.16)
        const offsetX = cluster.x * width + x * 9
        const skyY = compact && index === 1 ? .89 : cluster.y
        const offsetY = (skyY * height - parallax * .14 + height) % height + y * 8
        const points = cluster.points.map(([px, py]) => [offsetX + px * scale, offsetY + py * scale])
        const pulse = .5 + .5 * Math.sin(t * (.88 + index * .062) + index * 1.7)
        ctx.strokeStyle = `rgba(200,222,255,${.18 + prominence + pulse * .33})`
        ctx.lineWidth = .8
        ctx.beginPath()
        for (const [from, to] of cluster.edges) {
          ctx.moveTo(points[from][0], points[from][1])
          ctx.lineTo(points[to][0], points[to][1])
        }
        ctx.stroke()
        for (const [point, [px, py]] of points.entries()) {
          const major = point % 3 === 0
          const radius = (major ? 1.65 : 1.05) * (1 + .32 * pulse)
          const halo = ctx.createRadialGradient(px, py, 0, px, py, radius * 5)
          halo.addColorStop(0, `rgba(143,186,255,${.16 + .42 * pulse})`)
          halo.addColorStop(.45, `rgba(103,153,255,${.04 + .10 * pulse})`)
          halo.addColorStop(1, 'rgba(103,153,255,0)')
          ctx.fillStyle = halo
          ctx.fillRect(px - radius * 5, py - radius * 5, radius * 10, radius * 10)
          ctx.beginPath()
          ctx.fillStyle = `rgba(231,242,255,${(major ? .7 : .47) + pulse * .28})`
          ctx.arc(px, py, radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.font = `400 ${compact ? 9 : 11}px "JetBrains Mono", monospace`
      const entry = Math.min(1, scroll / Math.max(1, height))
      const digitCount = compact ? 13 : digits.length
      for (let index = 0; index < digitCount; index++) {
        const digit = digits[index]
        const drift = Math.sin(t * .17 + digit.phase * 8)
        const dx = digit.x * width + drift * (5 + 12 * entry)
        const dy = (digit.y * height - parallax * .07 + height) % height + drift * 7
        const alpha = .31 + digit.phase * .31 - entry * .14
        if (entry > .65 && entry < 1 && index % 2 === 0) {
          ctx.fillStyle = `rgba(126,157,220,${alpha})`
          for (let part = 0; part < 4; part++) ctx.fillRect(dx + part * 3 + drift * part * 3, dy - part * 3, 1, 1)
        } else {
          const period = 2.6 + digit.y * 2
          const cycle = t / period + digit.phase * .85
          const step = Math.floor(cycle)
          const fade = Math.max(0, 1 - (1 - cycle + step) * period / .38)
          ctx.fillStyle = `rgba(120,151,224,${alpha * (1 - fade)})`
          ctx.fillText(binaryValue(index, step), dx, dy)
          if (fade > 0) {
            ctx.fillStyle = `rgba(120,151,224,${alpha * fade})`
            ctx.fillText(binaryValue(index, step + 1), dx, dy)
          }
        }
      }
    }

    function fit() {
      if (!element || !ctx) return
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      element.width = width * dpr
      element.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(performance.now())
    }

    function tick(now: number) {
      const interval = window.scrollY > height * 2 ? 85 : 42
      if (now - lastFrame >= interval) {
        draw(now)
        lastFrame = now
      }
      timer = requestAnimationFrame(tick)
    }
    function move(event: PointerEvent) {
      x = event.clientX / width - .5
      y = event.clientY / height - .5
    }
    fit()
    window.addEventListener('resize', fit)
    if (!reducedMotion && visible) {
      window.addEventListener('pointermove', move, { passive: true })
      timer = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(timer)
      window.removeEventListener('resize', fit)
      window.removeEventListener('pointermove', move)
    }
  }, [reducedMotion, visible])

  return <div className="atmosphere" aria-hidden="true"><div className="nebula" /><canvas ref={canvas} /></div>
}
