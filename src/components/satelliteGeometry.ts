// Coordinates use the same 680-unit frame as the orbital guides.
export function satelliteDigits(compact: boolean) {
  const positions: number[] = []
  const bit = (x: number, y: number, z: number, brightness: number) => {
    positions.push(x / 100, y / 100, z / 100, brightness)
  }

  // Keep the same silhouette with larger, more widely spaced digits on phones.
  const columns = compact ? 4 : 7
  const rows = compact ? 3 : 5
  const body = compact ? 4 : 7
  const dx = 56 / body
  const dy = 84 / body
  for (const side of [-1, 1]) {
    for (let i = 0; i < (compact ? 3 : 5); i++) {
      for (const y of compact ? [0] : [-6, 6]) bit(side * (68 + i * dx), y, 0, .85)
    }
    // Three separately framed solar modules on each boom.
    for (let panel = 0; panel < 3; panel++) {
      for (let i = 0; i <= columns; i++) {
        for (let j = -rows; j <= rows; j++) {
          const edge = i === 0 || i === columns || Math.abs(j) === rows
          for (const z of [-5, 5]) {
            bit(side * (110 + panel * 72 + i * dx), j * 60 / rows, z, edge ? .93 : .48 + j / rows * .16)
          }
        }
      }
    }
  }

  // Cover all six faces, sharing the digits along the corners.
  const depth = compact ? 5 : 9
  for (let i = -body; i <= body; i++) {
    for (let j = -body; j <= body; j++) {
      const rim = Math.abs(i) === body || Math.abs(j) === body
      const inset = Math.abs(i) <= body * .6 && Math.abs(j) <= body * .5
      for (const z of [-48, 48]) bit(i * dx, j * dy, z, rim ? 1 : inset ? .42 : .8)
    }
    for (let k = 1; k < depth; k++) {
      const z = 96 * k / depth - 48
      for (const side of [-1, 1]) {
        bit(side * 56, i * dy, z, Math.abs(i) === body ? .95 : .54)
        if (Math.abs(i) < body) bit(i * dx, side * 84, z, .72)
      }
    }
  }
  // Wrap the thruster in rings of digits so they stay on its surface.
  for (let ring = 0; ring <= 3; ring++) {
    const radius = 30 + 6 * ring
    const count = Math.round(2 * Math.PI * radius / (dx * 1.5))
    for (let i = 0; i < count; i++) {
      const angle = i * 2 * Math.PI / count
      bit(radius * Math.cos(angle), -86 - ring * 12, radius * Math.sin(angle), ring === 3 ? 1 : .6)
    }
  }
  // Parabolic reflector, feed supports and receiver.
  for (let row = 0; row <= rows; row++) {
    const radius = 96 * Math.sqrt(row / rows)
    const count = Math.max(1, Math.round(2 * Math.PI * radius / (dx * 1.45)))
    for (let i = 0; i < count; i++) {
      const angle = i * 2 * Math.PI / count
      bit(radius * Math.cos(angle), 108 + row * 60 / rows, radius * Math.sin(angle),
        row === rows ? 1 : .8 - .3 * row / rows)
    }
  }
  for (let j = 1; j <= 6; j += compact ? 2 : 1) {
    for (const side of [-1, 1]) bit(side * (7 - j) * 10, 168 + j * 10, 0, .9)
  }
  if (!compact) for (const x of [-8, 0, 8]) bit(x, 240, 0, 1)
  bit(0, 252, 0, 1)

  return new Float32Array(positions)
}

export function digitTexture() {
  const atlas = document.createElement('canvas')
  atlas.width = 128
  atlas.height = 64
  const ctx = atlas.getContext('2d')!
  ctx.fillStyle = 'white'
  ctx.font = 'bold 56px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('0', 32, 32)
  ctx.fillText('1', 96, 32)
  return atlas
}

type Point = [number, number, number]

// The solid faces write depth before the characters are drawn.
export function satelliteHull() {
  const vertices: number[] = []
  function quad(a: Point, b: Point, c: Point, d: Point) {
    vertices.push(...a, ...b, ...c, ...a, ...c, ...d)
  }

  function box(center: number, width: number, height: number, depth: number) {
    const corners: Point[] = Array.from({ length: 8 }, (_, n) => [
      center + (n & 1 ? width : -width) / 2,
      (n & 2 ? height : -height) / 2,
      (n & 4 ? depth : -depth) / 2,
    ])
    for (const [a, b, c, d] of [[0,1,3,2], [4,5,7,6], [0,1,5,4], [2,3,7,6], [0,2,6,4], [1,3,7,5]]) {
      quad(corners[a], corners[b], corners[c], corners[d])
    }
  }

  function revolve(profile: [number, number][]) {
    function point(i: number, angle: number): Point {
      const [r, y] = profile[i]
      return [r * Math.cos(angle), y, r * Math.sin(angle)]
    }
    for (let i = 1; i < profile.length; i++) {
      for (let j = 0; j < 48; j++) {
        const a = j * Math.PI / 24
        const b = (j + 1) * Math.PI / 24
        quad(point(i - 1, a), point(i - 1, b), point(i, b), point(i, a))
      }
    }
  }

  box(0, 1.105, 1.665, .945)
  box(0, 2.18, .12, .1)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) box(side * (1.38 + i * .72), .56, 1.2, .06)
  }
  revolve([[.21, .82], [.14, 1.1], [0, 1.1]])
  revolve([[.29, -.83], [.47, -1.21], [0, -1.21]])
  revolve(Array.from({ length: 17 }, (_, i) => {
    const t = i / 16
    return [.93 * t, 1.1 + .56 * t * t]
  }))
  return new Float32Array(vertices)
}
