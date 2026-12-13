import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { createSatellite } from './satelliteRenderer'

interface SceneProps {
  progress: RefObject<number>
  pointer: RefObject<{ x: number; y: number }>
  active: boolean
  compact: boolean
  onReady: (ready: boolean) => void
}

function smooth(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

function drawPlanets(ctx: CanvasRenderingContext2D, time: number, progress: number, expand: number) {
  ctx.clearRect(0, 0, 680, 680)
  if (!expand) return
  ctx.save()
  ctx.translate(340, 340)
  ctx.rotate(-.16)
  ctx.globalAlpha = expand
  const zoom = 1 - .38 * smooth(progress, .88, 1)
  ctx.scale(zoom, zoom)

  function sphere(x: number, y: number, radius: number, color: string) {
    const gradient = ctx.createRadialGradient(x - radius * .35, y - radius * .4, 0, x, y, radius)
    gradient.addColorStop(0, '#fff')
    gradient.addColorStop(.5, color)
    gradient.addColorStop(1, '#4a68ad')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
  }

  for (const [i, radius] of [135, 207, 290].entries()) {
    const tilt = .32 + .04 * i
    ctx.strokeStyle = '#c0d6ffa8'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.ellipse(0, 0, radius, radius * tilt, 0, 0, Math.PI * 2)
    ctx.stroke()
    const phase = time * (.22 + i * .08) + i * 1.75 + progress * 2.4
    sphere(radius * Math.cos(phase), radius * tilt * Math.sin(phase), [12, 23, 16][i], ['#bfd4fa', '#e0ebfb', '#90adf2'][i])
  }
  ctx.shadowColor = '#769fff'
  ctx.shadowBlur = 40
  sphere(0, 0, 59 * expand, '#daeaff')
  ctx.restore()
}

export default function SatelliteScene({ progress, pointer, active, compact, onReady }: SceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const planets = useRef<HTMLCanvasElement>(null)
  const render = useRef<((now: number) => void) | null>(null)

  useEffect(() => {
    const element = canvas.current!
    const overlay = planets.current!
    const gl = element.getContext('webgl2', { alpha: true, antialias: !compact, powerPreference: 'low-power' })
    const ctx = overlay.getContext('2d')
    if (!gl || !ctx) return
    let scene: ReturnType<typeof createSatellite> | undefined
    let time = 0, previous = 0, pitch = 0, yaw = 0

    function draw(now: number) {
      if (!scene || !ctx) return
      const dt = Math.min(.06, (now - previous) / 1000)
      previous = now
      time += dt
      const p = progress.current
      const push = smooth(p, .03, .46)
      const expand = smooth(p, .34, .74)
      const damping = 1 - Math.exp(-6 * dt)
      yaw += (.08 + Math.sin(time * .2) * .08 + pointer.current.x * .95 * (1 - push) + push * .76 - yaw) * damping
      pitch += (-.05 + Math.sin(time * .24) * .075 + pointer.current.y * .63 * (1 - push) + expand * .38 - pitch) * damping
      scene.draw(time, pitch, yaw, push, expand)
      drawPlanets(ctx, time, p, expand)
    }

    function fit() {
      const size = Math.max(1, Math.round(element.clientWidth * Math.min(devicePixelRatio, 2)))
      element.width = element.height = overlay.width = overlay.height = size
      ctx?.setTransform(size / 680, 0, 0, size / 680, 0, 0)
      draw(performance.now())
    }
    function start() {
      try {
        scene = createSatellite(gl!, compact)
        fit()
        render.current = draw
        onReady(true)
      } catch (error) {
        console.warn('Satellite rendering unavailable', error)
        onReady(false)
      }
    }
    function lost(event: Event) {
      event.preventDefault()
      render.current = null
      scene = undefined
      onReady(false)
    }
    start()
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    element.addEventListener('webglcontextlost', lost)
    element.addEventListener('webglcontextrestored', start)
    return () => {
      observer.disconnect()
      element.removeEventListener('webglcontextlost', lost)
      element.removeEventListener('webglcontextrestored', start)
      render.current = null
      scene?.dispose()
    }
  }, [compact, onReady, pointer, progress])

  useEffect(() => {
    if (!active) return
    const interval = 1000 / (compact ? 28 : 40)
    let frame = 0, last = 0
    function tick(now: number) {
      if (now - last >= interval) {
        last = now - (now - last) % interval
        render.current?.(now)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, compact])

  return <><canvas ref={canvas} /><canvas ref={planets} /></>
}
