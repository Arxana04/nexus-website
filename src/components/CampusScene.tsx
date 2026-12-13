import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { drawStar, formationDuration, height, paintCampus, stars, width } from './campus'
import { usePageVisible, useReducedMotion } from '../hooks'

const brightStars = stars.filter(({ size }) => size > 3)
const orbits = [130, 223, 333, 442]
const planetColors = ['#bdceff', '#7495f0', '#cbdff9', '#889ad8']

function smoothStep(value: number) {
  const t = Math.max(0, Math.min(value, 1))
  return t * t * (3 - 2 * t)
}

// The campus nodes fan out onto tilted orbits as the visitor scrolls.
function drawOrbits(ctx: CanvasRenderingContext2D, time: number, progress: number) {
  const transition = smoothStep((progress - .26) / .44)
  const reveal = smoothStep((progress - .4) / .32)
  const angle = -.2 * transition
  const tilt = .31 + .1 * Math.sin(progress * Math.PI)
  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.rotate(angle)
  ctx.globalAlpha = 1 - smoothStep((progress - .67) / .22)
  for (const [i, star] of stars.entries()) {
    const radius = orbits[i % orbits.length]
    const phase = i * 2.4 + progress * 2 + time * .05
    const initialX = star.x - width / 2
    const initialY = star.y - height / 2
    const x = initialX + (radius * Math.cos(phase) - initialX) * transition
    const y = initialY + (radius * tilt * Math.sin(phase) - initialY) * transition
    drawStar(ctx, x, y, star.size * (1 - transition * .53))
  }
  ctx.globalAlpha = reveal
  for (const [i, radius] of orbits.entries()) {
    ctx.beginPath()
    ctx.ellipse(0, 0, radius, radius * tilt, 0, 0, 2 * Math.PI)
    ctx.strokeStyle = '#a8c5ff96'
    ctx.lineWidth = 1.5
    ctx.stroke()
    const phase = i * 2.4 + progress * 2 + time * (.16 - .026 * i)
    const x = radius * Math.cos(phase)
    const y = radius * tilt * Math.sin(phase)
    const size = [11, 18, 25, 15][i]
    const light = ctx.createRadialGradient(x - size * .36, y - size * .4, 0, x, y, size)
    light.addColorStop(0, '#ffffff')
    light.addColorStop(.38, planetColors[i])
    light.addColorStop(1, '#172a59')
    ctx.fillStyle = light
    ctx.beginPath()
    ctx.arc(x, y, size, 0, 2 * Math.PI)
    ctx.fill()
  }
  drawStar(ctx, 0, 0, 25)
  ctx.restore()
}

export function CampusScene({ progress }: { progress: RefObject<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const started = useRef<number | null>(null)
  const reduced = useReducedMotion()
  const visible = usePageVisible()

  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext('2d')
    const artwork = document.createElement('canvas')
    const background = artwork.getContext('2d')
    if (!element || !ctx || !background) return

    if (started.current === null) started.current = performance.now()
    const start = started.current
    let frame = 0
    let last = 0
    let nearby = false
    function draw(now: number) {
      if (!ctx) return
      const t = reduced ? 0 : now / 1000
      const p = reduced ? 0 : progress.current
      const elapsed = (now - start) / 1000
      ctx.clearRect(0, 0, width, height)
      if (!reduced && elapsed < formationDuration && p === 0) {
        paintCampus(ctx, elapsed)
        return
      }
      const campusOpacity = 1 - smoothStep((p - .26) / .24)
      if (campusOpacity > 0) {
        ctx.globalAlpha = campusOpacity
        ctx.drawImage(artwork, 0, 0, width, height)
        for (const [i, star] of brightStars.entries()) {
          const pulse = .5 + .5 * Math.sin(t * 1.22 + i * 2.4)
          ctx.globalAlpha = campusOpacity * pulse * .5
          drawStar(ctx, star.x, star.y, star.size * 1.23)
        }
      }
      if (p > .26) drawOrbits(ctx, t, p)
      ctx.globalAlpha = 1
    }
    function tick(now: number) {
      const animating = now - start < formationDuration * 1000 || progress.current > 0
      if (now - last > (animating ? 16 : 50)) {
        draw(now)
        last = now
      }
      frame = requestAnimationFrame(tick)
    }
    function fit() {
      if (!element || !ctx || !background || !element.clientWidth || !element.clientHeight) return
      const scale = Math.min(2, window.devicePixelRatio || 1)
      const pixelWidth = Math.round(element.clientWidth * scale)
      const pixelHeight = Math.round(element.clientHeight * scale)
      artwork.width = element.width = pixelWidth
      artwork.height = element.height = pixelHeight
      ctx.setTransform(element.width / width, 0, 0, element.height / height, 0, 0)
      background.setTransform(element.width / width, 0, 0, element.height / height, 0, 0)
      paintCampus(background)
      draw(performance.now())
    }
    fit()
    const resize = new ResizeObserver(fit)
    resize.observe(element)
    const intersection = new IntersectionObserver(([entry]) => {
      if (nearby === entry.isIntersecting) return
      nearby = entry.isIntersecting
      cancelAnimationFrame(frame)
      if (visible && nearby && !reduced) frame = requestAnimationFrame(tick)
    })
    intersection.observe(element)
    return () => {
      cancelAnimationFrame(frame)
      intersection.disconnect()
      resize.disconnect()
    }
  }, [progress, reduced, visible])

  return <canvas className="campus-scene" ref={canvas} width={width} height={height} role="img"
    aria-label="A constellation tracing the domed main building of Manipal University Jaipur" />
}
