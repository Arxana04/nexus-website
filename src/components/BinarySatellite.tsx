import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, CanvasTexture, Float32BufferAttribute, DoubleSide, Group, MeshStandardMaterial, ShaderMaterial, Vector2 } from 'three'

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

const dishProfile = Array.from({ length: 17 }, (_, i) => {
  const t = i / 16
  return new Vector2(.93 * t, 1.1 + .56 * t * t)
})

export function useBinarySatellite(compact: boolean) {
  const satellite = useRef<Group>(null)
  // The dark surfaces occlude rear digits and catch light as the satellite turns.
  const hull = useMemo(() => new MeshStandardMaterial({
    color: '#112453', metalness: .38, roughness: .6, side: DoubleSide, transparent: true,
  }), [])
  useEffect(() => () => hull.dispose(), [hull])
  const material = useRef<ShaderMaterial>(null)
  const geometry = useMemo(() => satelliteGeometry(compact), [compact])
  const uniforms = useMemo(() => ({
    atlas: { value: digitTexture() }, size: { value: 1 }, time: { value: 0 }, expand: { value: 0 },
  }), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => uniforms.atlas.value.dispose(), [uniforms])

  function update(time: number, expand: number, pixels: number) {
    if (!satellite.current || !material.current) return
    hull.opacity = Math.max(0, 1 - expand * 3)
    hull.visible = hull.opacity > 0
    satellite.current.visible = expand < 1
    satellite.current.rotation.set(.13, .24, .54 + Math.sin(time * .3) * .04)
    material.current.uniforms.time.value = time
    material.current.uniforms.expand.value = expand
    material.current.uniforms.size.value = pixels * (compact ? .034 : .019)
  }

  const model = (
    <group ref={satellite}>
      <mesh material={hull}><boxGeometry args={[1.105, 1.665, .945]} /></mesh>
      <mesh material={hull}><latheGeometry args={[dishProfile, 48]} /></mesh>
      <mesh material={hull} position={[0, .96, 0]}><cylinderGeometry args={[.14, .21, .28, 16]} /></mesh>
      <mesh material={hull} position={[0, -1.03, 0]}><cylinderGeometry args={[.29, .47, .36, 24]} /></mesh>
      <mesh material={hull}><boxGeometry args={[2.18, .12, .1]} /></mesh>
      {[-1, 1].flatMap(side => [0, 1, 2].map(panel => (
        <mesh key={side * (panel + 1)} position={[side * (1.38 + panel * .72), 0, 0]} material={hull}>
          <boxGeometry args={[.56, 1.2, .06]} />
        </mesh>
      )))}
      <points geometry={geometry} renderOrder={1}>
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
              // Lift the glyphs slightly above the shell to avoid slicing letters at oblique angles.
              vec4 view = modelViewMatrix * vec4(p, 1.);
              view.z += .052;
              gl_Position = projectionMatrix * view;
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
