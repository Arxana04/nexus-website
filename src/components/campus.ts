// Coordinates trace the front elevation in the supplied aerial view, mirrored about the dome.
type Point = [number, number]
type Star = { x: number; y: number; size: number }
type Segment = { points: Point[]; strength: number }

export const width = 1000
export const height = 660
const center = width / 2
const lines: Segment[] = []
const nodes = new Map<string, Star>()

function star([x, y]: Point, size: number) {
  const key = Math.round(x) + ',' + Math.round(y)
  if ((nodes.get(key)?.size ?? 0) < size) nodes.set(key, { x, y, size })
}

function path(strength: number, ...points: Point[]) {
  lines.push({ points, strength })
  for (const point of points) star(point, .6 + strength * 1.6)
}

function buildDome() {
  path(1, [500, 39], [500, 72], [490, 90], [510, 90], [500, 72])
  star([500, 39], 6)
  star([500, 72], 3.3)

  // The ribs converge at the finial. Faceted arcs give the roof its star-map outline.
  const rings = [
    [91, 12], [102, 39], [122, 62], [151, 79], [186, 86], [199, 86],
    [240, 86], [251, 94], [262, 84], [311, 84], [323, 95],
  ]
  const ribs = [-1, -.83, -.46, 0, .46, .83, 1]
  const tiers = rings.map(([y, radius]) => ribs.map((u): Point =>
    [center + radius * u, y + (1 - u * u) * radius * .115]))
  for (const [index, tier] of tiers.entries()) {
    path([1, .28, .21, .26, 1, .78, .65, 1, .65, .7, 1][index], ...tier)
    if (index === 0) continue
    for (const [column, point] of tier.entries()) {
      const edge = column === 0 || column === ribs.length - 1
      path(edge ? .95 : index <= 4 ? .76 : .56, tiers[index - 1][column], point)
      if (column && index <= 4) {
        const left = column <= 3
        const start = tiers[index - 1][left ? column : column - 1]
        path(.22, start, tier[left ? column - 1 : column])
      }
    }
  }
  for (const tier of [1, 4, 7, 10]) {
    star(tiers[tier][0], 3.6)
    star(tiers[tier][6], 3.6)
  }
  star(tiers[4][3], 3.8)
  for (const offset of [-62, -22, 22, 62]) {
    const x = center + offset
    const y = 216 - Math.abs(offset) * .07
    path(.43, [x - 5, y + 17], [x - 5, y], [x + 5, y], [x + 5, y + 17])
    path(.5, [x - 6, y + 92], [x - 6, y + 63], [x + 6, y + 63], [x + 6, y + 92])
  }
}

function buildWing(side: number) {
  const point = (distance: number, y: number): Point => [center + side * distance, y]
  const outer = point(457, 326)
  const corner = point(351, 277)
  const inner = point(104, 378)
  const base = point(430, 431)
  const foot = point(104, 492)
  path(.94, outer, corner, point(162, 299), point(111, 322), point(94, 323))
  path(.85, point(162, 299), point(162, 343), point(131, 356), inner)
  path(1, outer, inner, foot, base, outer)
  path(.54, point(451, 339), point(104, 391))
  path(.56, point(437, 407), point(104, 465))
  path(.38, point(441, 383), point(104, 436))
  for (const vertex of [outer, corner, inner, base, foot]) star(vertex, 4.3)

  // A few of the repeated bays and arches convey the perspective of the long wings.
  const bays = 10
  for (let i = 0; i <= bays; i++) {
    const t = i / bays
    const top = point(121 + 310 * t, 389 - 46 * t)
    const bottom = point(120 + 294 * t, 462 - 52 * t)
    path(.68, top, bottom)
    path(.31, [top[0] + side * 6, top[1] - 1], [bottom[0] + side * 6, bottom[1] - 1])
    if (i === bays) continue
    const archX = 133 + 288 * t
    const archY = 486 - 55 * t
    path(.51, point(archX - 7, archY), point(archX - 7, archY - 12), point(archX, archY - 19),
      point(archX + 7, archY - 14), point(archX + 7, archY - 2))
    if (i % 3 === 1) star(top, 2.75)
  }

  const roof = [corner, point(326, 308), point(273, 286), point(234, 324), point(162, 299), point(162, 343)]
  path(.44, ...roof)
  path(.29, outer, roof[1], point(293, 350), roof[3], point(197, 364), roof[5])
  path(.34, corner, point(389, 336), roof[1], roof[3], roof[5])
  path(.64, point(104, 378), point(94, 345), point(94, 323))
  path(.34, point(94, 345), point(162, 343), point(111, 322))
  star(roof[1], 3)
  star(roof[3], 2.8)
}

function buildEntrance() {
  path(.9, [405, 323], [405, 347], [500, 357], [595, 347], [595, 323])
  path(.85, [391, 383], [407, 355], [593, 355], [609, 383], [391, 383])
  path(1, [391, 383], [391, 396], [609, 396], [609, 383])
  path(.42, [407, 355], [453, 383], [500, 357], [547, 383], [593, 355])
  for (const x of [408, 445, 482, 518, 555, 592]) {
    path(.93, [x - 5, 401], [x - 5, 512], [x + 5, 512], [x + 5, 401])
    for (const y of [397, 515]) path(.74, [x - 9, y], [x + 9, y])
    if (x === 408 || x === 592) star([x - 5, 401], 3.2)
  }
  path(.55, [491, 505], [491, 443], [509, 443], [509, 505])
  path(.9, [391, 396], [391, 518], [609, 518], [609, 396])
  for (const x of [391, 609]) {
    star([x, 383], 4.3)
    star([x, 518], 4)
  }
  for (let step = 0; step < 5; step++) {
    const offset = 121 + step * 22
    const y = 526 + step * 17
    path(.66 - step * .07, [center - offset, y], [center + offset, y])
  }
  for (const sign of [-1, 1]) {
    path(.65, [center + sign * 109, 518], [center + sign * 209, 594])
    path(.27, [center + sign * 25, 518], [center + sign * 33, 594])
    star([center + sign * 209, 594], 3.2)
  }
}

buildDome()
buildWing(-1)
buildWing(1)
buildEntrance()

export const stars = [...nodes.values()]

export function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  if (size > 2.4) {
    const radius = size * 6
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
    light.addColorStop(0, '#e5f6ff')
    light.addColorStop(.12, '#94c5ffb5')
    light.addColorStop(.45, '#447aff45')
    light.addColorStop(1, '#2959d300')
    ctx.fillStyle = light
    ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
    ctx.fillStyle = '#d6edffd9'
    ctx.beginPath()
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4
      const ray = i % 2 ? size * .4 : size * (i % 4 ? 3.6 : 2.6)
      ctx.lineTo(x + Math.cos(angle) * ray, y + Math.sin(angle) * ray)
    }
    ctx.fill()
  }
  ctx.fillStyle = size < 1.4 ? '#95b7f2' : '#f4faff'
  ctx.beginPath()
  ctx.arc(x, y, size * .8, 0, Math.PI * 2)
  ctx.fill()
}

// Cache the fine linework, scattered stardust and node halos at the current display resolution.
export function paintCampus(ctx: CanvasRenderingContext2D) {
  const glow = ctx.createRadialGradient(500, 323, 0, 500, 323, 355)
  glow.addColorStop(0, '#416ec43a')
  glow.addColorStop(1, '#223c9300')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  let seed = 47
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (const { points, strength } of lines) {
    ctx.strokeStyle = 'rgba(176, 211, 255, ' + strength + ')'
    ctx.lineWidth = .82 + strength * .86
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.stroke()
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1]
      const dx = points[i][0] - x
      const dy = points[i][1] - y
      const count = Math.hypot(dx, dy) * strength * .4
      for (let j = 0; j < count; j++) {
        const t = random()
        const spread = 2 + random() ** 3 * 33
        ctx.globalAlpha = .22 + random() * .65
        drawStar(ctx, x + dx * t + (random() - .5) * spread, y + dy * t + (random() - .5) * spread, .4 + random() * .92)
      }
    }
    ctx.globalAlpha = 1
  }
  for (const { x, y, size } of stars) drawStar(ctx, x, y, size)
}
