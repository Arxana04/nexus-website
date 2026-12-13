// The front elevation is mirrored about the dome in a 1000 × 660 sky.
type Point = [number, number]
type Star = { x: number; y: number; size: number; arrival: number }
type Connection = { from: Star; to: Star; strength: number }

export const width = 1000
export const height = 660
const center = width / 2
const connections: Connection[] = []
const nodes = new Map<string, Star>()

function star([x, y]: Point, size: number) {
  const key = x + ',' + y
  const existing = nodes.get(key)
  if (existing) {
    existing.size = Math.max(existing.size, size)
    return existing
  }
  // The first wave descends the dome, then branches out along both wings.
  const arrival = .22 + (y + Math.abs(center - x) * .84) / 575
  const node = { x, y, size, arrival }
  nodes.set(key, node)
  return node
}

function path(strength: number, ...points: Point[]) {
  const vertices = points.map(point => star(point, 1.15 + strength * 1.7))
  for (let i = 1; i < vertices.length; i++) {
    const a = vertices[i - 1]
    const b = vertices[i]
    const [from, to] = a.arrival < b.arrival ? [a, b] : [b, a]
    connections.push({ from, to, strength })
  }
}

function buildDome() {
  path(1, [500, 39], [500, 76], [500, 92])
  star([500, 39], 5.6)
  for (const side of [-1, 1]) {
    const point = (distance: number, y: number): Point => [center + side * distance, y]
    const shoulder = point(39, 102)
    const rim = point(86, 189)
    const belt = point(92, 249)
    const base = point(95, 323)
    path(.96, [500, 92], shoulder, point(68, 130), point(81, 158), rim, belt, base)
    path(.72, [500, 92], point(28, 135), point(41, 197), point(44, 258), point(45, 331))
    path(.46, shoulder, point(28, 135), point(81, 158))
    path(.9, rim, point(41, 197), [500, 201])
    path(.82, belt, point(44, 258), [500, 262])
    path(.87, base, point(45, 331), [500, 335])
    star(shoulder, 3.6)
    star(rim, 4.3)
    star(belt, 3.4)
    star(base, 3.8)
  }
  path(.57, [500, 92], [500, 145], [500, 201])
  star([500, 201], 3.8)
}

function buildWing(side: number) {
  const point = (distance: number, y: number): Point => [center + side * distance, y]
  const outer = point(457, 326)
  const corner = point(351, 277)
  const inner = point(109, 383)
  const base = point(430, 431)
  const foot = point(109, 492)
  const ridge = point(172, 301)
  const roof = point(265, 288)

  path(.86, point(95, 323), ridge, roof, corner, outer)
  path(.84, outer, base)
  path(.57, ridge, point(155, 344), inner)
  path(.46, point(155, 344), point(234, 325), roof, point(326, 311), corner)
  path(.4, point(234, 325), point(299, 352), point(326, 311), outer)

  // Sparse bays and diagonal links leave the night sky visible through the facade.
  const eaves = [inner, point(170, 372), point(232, 361), point(299, 352), point(376, 339), outer]
  const foundation = [foot, point(168, 481), point(225, 470), point(290, 458), point(363, 444), base]
  path(.95, ...eaves)
  path(.88, ...foundation)
  for (let i = 1; i < eaves.length - 1; i++) path(.52, eaves[i], foundation[i])
  path(.35, eaves[1], foundation[2], eaves[3])
  path(.32, eaves[4], base)
  for (const vertex of [outer, corner, inner, base, foot]) star(vertex, 4.2)
  for (const vertex of [ridge, eaves[2], foundation[3], point(326, 311)]) star(vertex, 3.5)
}

function buildEntrance() {
  path(.8, [405, 323], [405, 354], [500, 365], [595, 354], [595, 323])
  path(.85, [391, 383], [405, 354])
  path(.85, [595, 354], [609, 383])
  path(.52, [431, 383], [500, 365], [569, 383])

  const columns = [391, 431, 476, 524, 569, 609]
  const lintel = columns.map((x): Point => [x, 383])
  const steps = columns.map((x): Point => [x, 518])
  path(.95, ...lintel)
  path(.95, ...steps)
  for (let i = 0; i < columns.length; i++) {
    const outer = i === 0 || i === columns.length - 1
    if (outer) {
      path(.9, lintel[i], [columns[i], 492], steps[i])
      star(steps[i], 4.4)
    } else {
      path(.68, lintel[i], steps[i])
    }
  }
  path(.6, [391, 518], [347, 552], [291, 594], [500, 594], [709, 594], [653, 552], [609, 518])
  path(.4, [347, 552], [500, 552], [653, 552])
  star([291, 594], 3.8)
  star([709, 594], 3.8)
}

buildDome()
buildWing(-1)
buildWing(1)
buildEntrance()

export const stars = [...nodes.values()]

export function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const radius = size * 5
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, '#ffffff')
  light.addColorStop(.19, '#b2dbffcd')
  light.addColorStop(.36, '#6aabff75')
  light.addColorStop(.65, '#437fff24')
  light.addColorStop(1, '#2959d300')
  ctx.fillStyle = light
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
  ctx.fillStyle = '#f9fdff'
  ctx.beginPath()
  ctx.arc(x, y, size, 0, Math.PI * 2)
  ctx.fill()
}

export const formationDuration = 2

export function paintCampus(ctx: CanvasRenderingContext2D, elapsed = formationDuration) {
  const glow = ctx.createRadialGradient(500, 323, 0, 500, 323, 355)
  glow.addColorStop(0, '#416ec42e')
  glow.addColorStop(1, '#223c9300')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  ctx.lineCap = 'round'
  for (const { from, to, strength } of connections) {
    if (elapsed <= from.arrival) continue
    const duration = Math.max(.16, to.arrival - from.arrival)
    const fraction = Math.min(1, (elapsed - from.arrival) / duration)
    ctx.strokeStyle = `rgba(172, 207, 255, ${strength * .8})`
    ctx.lineWidth = .68 + strength * .74
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(from.x + (to.x - from.x) * fraction, from.y + (to.y - from.y) * fraction)
    ctx.stroke()
  }
  for (const { x, y, size, arrival } of stars) {
    ctx.globalAlpha = Math.max(0, Math.min(1, (elapsed - arrival * .15) / .24))
    const flash = Math.max(0, 1 - Math.abs(elapsed - arrival) / .24)
    drawStar(ctx, x, y, size * (1 + .35 * flash))
  }
  ctx.globalAlpha = 1
}
