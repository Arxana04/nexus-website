import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, ShaderMaterial } from 'three'

// Coordinates use the same 680-unit frame as the orbital guides.
function satelliteGeometry(compact: boolean) {
  const positions: number[] = []
  const shades: number[] = []
  const bit = (x: number, y: number, z: number, brightness: number) => {
    positions.push(x / 100, y / 100, z / 100)
    shades.push(brightness)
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
          bit(side * (110 + panel * 72 + i * dx), j * 60 / rows, 0, edge ? .93 : .48 + j / rows * .16)
        }
      }
    }
  }

  // Bus, recessed instrument panel and shaded back edges.
  for (let i = -body; i <= body; i++) {
    for (let j = -body; j <= body; j++) {
      const rim = Math.abs(i) === body || Math.abs(j) === body
      const inset = Math.abs(i) <= body * .6 && Math.abs(j) <= body * .5
      bit(i * dx, j * dy, 38, rim ? 1 : inset ? .34 : .78)
    }
    bit(-56, i * dy, -34, .64)
    if (i > -body) bit(i * dx, 84, -34, .86)
  }
  for (let i = -4; i <= 4; i += compact ? 2 : 1) {
    bit(i * 8, -96, 0, .88)
    if (!compact) bit(i * 10, -109, 0, .55)
    bit(i * 12, -122, 0, 1)
    if (Math.abs(i) < 3) bit(i * 8, 96, 0, .86)
  }
  // Parabolic reflector, feed supports and receiver.
  for (let row = -rows; row <= 0; row++) {
    const width = Math.round(96 / dx * Math.sqrt(1 + row / rows))
    for (let i = -width; i <= width; i++) {
      bit(i * dx, 168 + row * 60 / rows, Math.sqrt(width ** 2 - i ** 2) * dx / 2,
        row === 0 || Math.abs(i) === width ? 1 : .55 - row / rows * .3)
    }
  }
  for (let j = 1; j <= 6; j += compact ? 2 : 1) {
    for (const side of [-1, 1]) bit(side * (7 - j) * 10, 168 + j * 10, 0, .9)
  }
  if (!compact) for (const x of [-8, 0, 8]) bit(x, 240, 0, 1)
  bit(0, 252, 0, 1)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('shade', new Float32BufferAttribute(shades, 1))
  return geometry
}

function digitTexture() {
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
  return new CanvasTexture(atlas)
}

export function useBinarySatellite(compact: boolean) {
  const satellite = useRef<Group>(null)
  const material = useRef<ShaderMaterial>(null)
  const geometry = useMemo(() => satelliteGeometry(compact), [compact])
  const uniforms = useMemo(() => ({
    atlas: { value: digitTexture() }, size: { value: 1 }, time: { value: 0 }, expand: { value: 0 },
  }), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => uniforms.atlas.value.dispose(), [uniforms])

  function update(time: number, expand: number, pixels: number) {
    if (!satellite.current || !material.current) return
    satellite.current.visible = expand < 1
    satellite.current.rotation.set(.13, .24, .54 + Math.sin(time * .3) * .04)
    material.current.uniforms.time.value = time
    material.current.uniforms.expand.value = expand
    material.current.uniforms.size.value = pixels * (compact ? .034 : .019)
  }

  const model = (
    <group ref={satellite}>
      <points geometry={geometry}>
        <shaderMaterial ref={material} transparent depthWrite={false} uniforms={uniforms}
          vertexShader={`
            attribute float shade;
            uniform float size, time, expand;
            varying float digit, light;
            void main() {
              float seed = fract(sin(dot(position, vec3(12.9898,78.233,43.13))) * 43758.5453);
              digit = mod(floor(seed * 97. + time * .23), 2.);
              light = shade + .09 * sin(position.x * 4. - time * 1.8 + seed);
              vec3 p = position * (1. + expand * seed * .6);
              p.y += expand * (seed - .5) * 3.;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
              gl_PointSize = size * 10.4 / gl_Position.w;
            }
          `}
          fragmentShader={`
            uniform sampler2D atlas;
            uniform float expand;
            varying float digit, light;
            void main() {
              vec2 uv = vec2((gl_PointCoord.x + digit) * .5, 1. - gl_PointCoord.y);
              float a = texture2D(atlas, uv).a;
              vec3 color = mix(vec3(.12,.42,1.), vec3(.97,1.,1.), light * light);
              gl_FragColor = vec4(color, a * (1. - expand));
            }
          `}
        />
      </points>
    </group>
  )
  return { model, update }
}
