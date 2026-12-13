import { useEffect, useRef } from 'react'
import { usePageVisible, useReducedMotion } from '../hooks'

const clusters = [
  { x: .12, y: .22, scale: 1, points: [[-52, 27], [-30, -10], [8, -15], [27, 13], [63, 5], [78, -26]], edges: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5]] },
  { x: .36, y: .8, scale: .84, points: [[-70, 13], [-34, 3], [-6, -27], [17, -2], [60, -11], [27, 30]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5]] },
  { x: .78, y: .17, scale: 1, points: [[-55, -26], [-26, 4], [8, -8], [42, -13], [71, 22], [18, 30]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 4]] },
  { x: .95, y: .72, scale: .9, points: [[-72, 31], [-38, -12], [-7, 12], [18, -20], [46, -5]], edges: [[0, 1], [1, 2], [1, 3], [2, 3], [3, 4]] },
  { x: .55, y: .39, scale: .6, points: [[-45, 20], [-16, -9], [15, -13], [26, 19], [54, 37]], edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
]
const code = '01001110 01000101 01011000 01010101 01010011'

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
    const digits = Array.from({ length: 34 }, (_, index) => ({ x: random(), y: random(), phase: random(), text: index % 7 === 0 ? code.split(' ')[index / 7 % 5] : index % 3 === 0 ? '10' : String(index % 2) }))
    let width = 0
    let height = 0
    let timer = 0
    let lastFrame = -Infinity
    let x = 0
    let y = 0

    function draw(time: number) {
      if (!ctx) return
      const t = reducedMotion ? 0 : time / 1000
      const scroll = reducedMotion ? 0 : window.scrollY
      const compact = width < 760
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
        const offsetY = (cluster.y * height - parallax * .14 + height) % height + y * 8
        const points = cluster.points.map(([px, py]) => [offsetX + px * scale, offsetY + py * scale])
        const pulse = Math.sin(t * .42 + index * 1.5)
        ctx.strokeStyle = `rgba(215,229,255,${.23 + prominence + pulse * .08})`
        ctx.lineWidth = .65
        ctx.beginPath()
        for (const [from, to] of cluster.edges) {
          ctx.moveTo(points[from][0], points[from][1])
          ctx.lineTo(points[to][0], points[to][1])
        }
        ctx.stroke()
        for (const [point, [px, py]] of points.entries()) {
          ctx.beginPath()
          ctx.fillStyle = point % 3 === 0 ? 'rgba(243,248,255,.85)' : 'rgba(193,210,240,.57)'
          ctx.arc(px, py, point % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.font = `400 ${compact ? 9 : 11}px "JetBrains Mono", monospace`
      const entry = Math.min(1, scroll / Math.max(1, height))
      for (const [index, digit] of digits.slice(0, compact ? 13 : digits.length).entries()) {
        const drift = Math.sin(t * .17 + digit.phase * 8)
        const dx = digit.x * width + drift * (5 + 12 * entry)
        const dy = (digit.y * height - parallax * .07 + height) % height + drift * 7
        const alpha = .24 + digit.phase * .34 - entry * .15
        if (entry > .65 && entry < 1 && index % 2 === 0) {
          ctx.fillStyle = `rgba(126,157,220,${alpha})`
          for (let part = 0; part < 4; part++) ctx.fillRect(dx + part * 3 + drift * part * 3, dy - part * 3, 1, 1)
        } else {
          const value = digit.text.length === 1 && Math.floor(t / 6 + digit.phase) % 2 ? String(1 - Number(digit.text)) : digit.text
          ctx.fillStyle = `rgba(110,139,204,${alpha})`
          ctx.fillText(value, dx, dy)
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
      draw(0)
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
