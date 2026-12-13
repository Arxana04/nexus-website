import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Curve, Group, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, TubeGeometry, Vector3 } from 'three'

const angles = [-.12, Math.PI / 3 - .12, -Math.PI / 3 - .12]
const ringColors = ['#9cb4ed', '#c4d1e5', '#839de4']
const shades = ['#bfd4fa', '#e0ebfb', '#a9c0f2']
const TAU = Math.PI * 2

class Ellipse extends Curve<Vector3> {
  constructor(private readonly major: number, private readonly minor: number) { super() }

  getPoint(t: number, target = new Vector3()) {
    const angle = t * TAU
    return target.set(this.major * Math.cos(angle), this.minor * Math.sin(angle), 0)
  }
}

interface SceneProps {
  progress: RefObject<number>
  pointer: RefObject<{ x: number; y: number }>
  active: boolean
  compact: boolean
  onReady: () => void
}

function Atom({ progress, pointer, compact, onReady }: SceneProps) {
  const model = useRef<Group>(null)
  const rings = useRef<(Group | null)[]>([])
  const bodies = useRef<(Mesh | null)[]>([])
  const guide = useRef<(MeshBasicMaterial | null)[]>([])
  const metal = useRef<(MeshPhysicalMaterial | null)[]>([])
  const nucleus = useRef<Mesh>(null)
  const nucleusMaterial = useRef<MeshPhysicalMaterial>(null)
  const emitted = useRef(false)
  const elapsed = useRef(0)
  const ringPath = useMemo(() => new Ellipse(2.72, 1.02), [])
  const segments = compact ? 100 : 192
  const ringGeometry = useMemo(() => new TubeGeometry(ringPath, segments, .078, compact ? 9 : 18, true), [ringPath, segments, compact])
  const guideGeometry = useMemo(() => new TubeGeometry(ringPath, segments, .014, 6, true), [ringPath, segments])

  useEffect(() => () => ringGeometry.dispose(), [ringGeometry])
  useEffect(() => () => guideGeometry.dispose(), [guideGeometry])

  useFrame(({ camera }, delta) => {
    const root = model.current
    if (!root) return
    const p = progress.current
    const push = MathUtils.smoothstep(p, .03, .46)
    const expand = MathUtils.smoothstep(p, .34, .74)
    const settle = MathUtils.smoothstep(p, .65, .9)
    const exit = MathUtils.smoothstep(p, .88, 1)
    const time = elapsed.current += Math.min(delta, .06)

    root.rotation.y = MathUtils.damp(root.rotation.y, .1 + Math.sin(time * .2) * .13 + pointer.current.x * .24 + push * .76 - settle * .83, 3, delta)
    root.rotation.x = MathUtils.damp(root.rotation.x, -.05 + Math.sin(time * .24) * .075 + pointer.current.y * .18 + expand * .38, 3, delta)
    root.rotation.z = Math.sin(time * .14) * .045
    root.position.y = Math.sin(time * .8) * .10 + settle * .18
    root.scale.setScalar(1 - exit * .38)
    camera.position.z = 10.4 - push * 1.4 + settle * 3.2
    for (const [index, angle] of angles.entries()) {
      const group = rings.current[index]
      const body = bodies.current[index]
      const orbit = guide.current[index]
      const material = metal.current[index]
      if (!group || !body || !orbit || !material) continue
      group.rotation.z = angle * (1 - expand) + expand * (-.11 + (index - 1) * .05)
      group.rotation.x = [.30, -.27, .29][index] * (1 - expand) + expand * [.01, .13, -.10][index]
      group.position.z = [.14, -.05, -.14][index] * (1 - expand)
      group.scale.setScalar(1 + expand * (-.38 + index * .24))
      material.opacity = 1 - expand
      material.visible = material.opacity > .02
      material.depthWrite = material.opacity > .92
      orbit.opacity = expand * .72
      const phase = time * (.22 + index * .08) + index * 1.75 + p * 2.4
      ringPath.getPoint((phase % TAU) / TAU, body.position)
      const radius = .135 + expand * [.09, .22, .13][index]
      body.scale.setScalar(radius)
    }

    nucleus.current?.scale.setScalar(.62 + expand * .07 + Math.sin(time * 1.12) * .015)
    if (nucleusMaterial.current) {
      nucleusMaterial.current.emissiveIntensity = .64 + .08 * Math.sin(time * 1.12) + expand * 3.1
      nucleusMaterial.current.roughness = .24 + expand * .27
    }
    if (!emitted.current) {
      emitted.current = true
      queueMicrotask(onReady)
    }
  })

  return (
    <>
      <Environment resolution={compact ? 128 : 256} frames={1} environmentIntensity={.93}>
        <color attach="background" args={['#0a1223']} />
        <Lightformer form="rect" intensity={7} color="#f3f7ff" position={[-3, 5, 5]} rotation={[.1, -.17, -.52]} scale={[7, 2, 1]} />
        <Lightformer form="rect" intensity={4.3} color="#99b7ff" position={[4, -3, 3]} rotation={[0, -.55, .6]} scale={[2, 6, 1]} />
        <Lightformer form="rect" intensity={5} color="#dce9fc" position={[-5, -3, .5]} rotation={[0, Math.PI / 2, .5]} scale={[4, 1.3, 1]} />
        <Lightformer form="rect" intensity={3.8} color="#aebdff" position={[1, 1, -5]} rotation={[0, Math.PI, .6]} scale={[5, 2.5, 1]} />
      </Environment>
      <ambientLight color="#a8bcdf" intensity={.55} />
      <directionalLight color="#e6efff" position={[-4, 4, 4]} intensity={2.3} />
      <pointLight color="#90b2ff" position={[4, -2, 1]} intensity={20} distance={12} />
      <group ref={model}>
        {angles.map((angle, index) => (
          <group key={angle} ref={(value) => { rings.current[index] = value }}>
            <mesh geometry={ringGeometry}>
              <meshPhysicalMaterial ref={(value) => { metal.current[index] = value }} color={ringColors[index]} metalness={.72} roughness={.28} clearcoat={.46} clearcoatRoughness={.25} emissive="#4d68db" emissiveIntensity={.36} transparent />
            </mesh>
            <mesh geometry={guideGeometry}><meshBasicMaterial ref={(value) => { guide.current[index] = value }} color={shades[index]} transparent depthWrite={false} /></mesh>
            <mesh ref={(value) => { bodies.current[index] = value }}>
              <sphereGeometry args={[1, compact ? 16 : 32, compact ? 12 : 24]} />
              <meshStandardMaterial color={shades[index]} metalness={.63} roughness={.32} emissive={shades[index]} emissiveIntensity={.86} />
            </mesh>
          </group>
        ))}
        <mesh ref={nucleus}>
          <sphereGeometry args={[1, compact ? 32 : 64, compact ? 24 : 48]} />
          <meshPhysicalMaterial ref={nucleusMaterial} color="#c1d0e5" metalness={.67} roughness={.24} clearcoat={.8} clearcoatRoughness={.15} emissive="#669ffd" />
        </mesh>
      </group>
    </>
  )
}

function FrameBudget({ active, compact }: Pick<SceneProps, 'active' | 'compact'>) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    if (!active) return
    const interval = 1000 / (compact ? 28 : 40)
    let frame = 0
    let lastRender = performance.now() - interval

    function schedule(now: number) {
      const elapsed = now - lastRender
      if (elapsed >= interval) {
        lastRender = now - elapsed % interval
        invalidate()
      }
      frame = requestAnimationFrame(schedule)
    }

    frame = requestAnimationFrame(schedule)
    return () => cancelAnimationFrame(frame)
  }, [active, compact, invalidate])
  return null
}

export default function AtomScene(props: SceneProps) {
  return (
    <Canvas frameloop={props.active ? 'demand' : 'never'} dpr={[1, props.compact ? 1.12 : 1.35]}
      camera={{ position: [0, 0, 10.4], fov: 36, near: .1, far: 40 }}
      gl={{ alpha: true, antialias: !props.compact, powerPreference: props.compact ? 'low-power' : 'default' }}>
      <FrameBudget active={props.active} compact={props.compact} />
      <Atom {...props} />
    </Canvas>
  )
}
