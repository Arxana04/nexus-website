import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react'
import { club } from '../content'
import { useMedia, usePageVisible, useReducedMotion } from '../hooks'

const SatelliteScene = lazy(() => import('../components/SatelliteScene'))

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.failed ? null : this.props.children }
}

function canRenderScene() {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(context)
  } catch {
    return false
  }
}

function OrbitalGuides() {
  return (
    <svg className="orbital-guides" viewBox="0 0 680 680" fill="none" aria-hidden="true">
      <defs><radialGradient id="orbit-light"><stop stopColor="var(--accent-strong)" stopOpacity=".22" /><stop offset="1" stopColor="var(--indigo)" stopOpacity="0" /></radialGradient></defs>
      <circle cx="340" cy="340" r="284" fill="url(#orbit-light)" />
      <g stroke="var(--accent)" strokeOpacity=".24">
        <circle cx="340" cy="340" r="261" strokeDasharray="2 7" />
        <circle cx="340" cy="340" r="227" strokeOpacity=".15" />
        <circle cx="340" cy="340" r="281" strokeOpacity=".15" />
        <path d="M340 47v45m0 497v45M47 340h45m497 0h45M141 141l19 19m360 360 19 19m0-398-19 19M160 520l-19 19" />
        <path d="M106 194a274 274 0 0 1 135-110m279 61a274 274 0 0 1 89 113M568 489a274 274 0 0 1-124 102" strokeOpacity=".42" />
        <ellipse cx="340" cy="340" rx="312" ry="100" transform="rotate(-23 340 340)" strokeOpacity=".25" />
      </g>
      <g fill="var(--silver)">
        <circle cx="541" cy="175" r="2.7" /><circle cx="162" cy="530" r="2.2" opacity=".64" />
        <circle cx="81" cy="329" r="1.8" opacity=".68" /><circle cx="583" cy="435" r="2.4" opacity=".7" />
      </g>
    </svg>
  )
}

export function Hero() {
  const stage = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const visual = useRef<HTMLDivElement>(null)
  const continuation = useRef<HTMLDivElement>(null)
  const scrollCue = useRef<HTMLAnchorElement>(null)
  const progress = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })
  const [webgl, setWebgl] = useState(false)
  const [ready, setReady] = useState(false)
  const [nearby, setNearby] = useState(true)
  const reduced = useReducedMotion()
  const compact = useMedia('(max-width: 760px)')
  const visible = usePageVisible()

  const onReady = useCallback(() => setReady(true), [])
  const onSceneError = useCallback(() => { setReady(false); setWebgl(false) }, [])

  useEffect(() => {
    if (reduced) { setReady(false); return }
    const timer = window.setTimeout(() => setWebgl(canRenderScene()), 75)
    return () => clearTimeout(timer)
  }, [reduced])

  useEffect(() => {
    const element = stage.current
    if (!element) return
    const io = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), { threshold: .02 })
    io.observe(element)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!ready || reduced) return
    const element = stage.current
    if (!element) return
    let disposed = false
    let cleanup: (() => void) | undefined
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed) return
      gsap.registerPlugin(ScrollTrigger)
      // Preserve a deep-linked section when the lazy hero adds its scroll distance.
      const target = document.getElementById(location.hash.slice(1))
      const anchored = target?.matches('.section') && Math.abs(target.getBoundingClientRect().top) < 130
      const handle = gsap.context(() => {
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: element, pin: true, start: 'top top',
            end: () => '+=' + Math.round(window.innerHeight * (compact ? 1.05 : 1.7)),
            anticipatePin: 1, scrub: .45, invalidateOnRefresh: true,
          },
          onUpdate: () => { progress.current = timeline.progress() },
        })
        timeline.to(copy.current, { autoAlpha: 0, y: -82, duration: .32 }, 0)
          .to(scrollCue.current, { autoAlpha: 0, duration: .18 }, 0)
          .to(visual.current, { xPercent: compact ? 0 : -39, yPercent: compact ? -64 : -5, duration: .55 }, .16)
          .to(visual.current, { opacity: .30, duration: .38 }, .62)
          .fromTo(continuation.current, { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: .21 }, .72)
          .to({}, { duration: .07 })
      }, element)
      if (anchored) {
        ScrollTrigger.refresh()
        target?.scrollIntoView({ behavior: 'instant' })
      }
      cleanup = () => handle.revert()
    }).catch(onSceneError)
    return () => { disposed = true; cleanup?.(); progress.current = 0 }
  }, [compact, onSceneError, ready, reduced])

  useEffect(() => {
    const element = visual.current
    if (!element || !webgl) return
    element.addEventListener('webglcontextlost', onSceneError, true)
    return () => element.removeEventListener('webglcontextlost', onSceneError, true)
  }, [onSceneError, webgl])

  return (
    <section className="hero" id="home" aria-labelledby="hero-title" tabIndex={-1}>
      <div className="hero-stage" ref={stage} onPointerMove={(event) => {
        if (event.pointerType === 'touch' || !ready || reduced || !visual.current) return
        const bounds = visual.current.getBoundingClientRect()
        pointer.current = {
          x: Math.tanh((event.clientX - bounds.left - bounds.width / 2) * 2 / bounds.width),
          y: Math.tanh((event.clientY - bounds.top - bounds.height / 2) * 2 / bounds.height),
        }
      }} onPointerLeave={() => { pointer.current = { x: 0, y: 0 } }}>
        <div className="hero-inner container">
          <div className="hero-copy" ref={copy}>
            <h1 id="hero-title"><img src="/images/nexus-hero.svg" width="482" height="179" alt="NEXUS" fetchPriority="high" /></h1>
            <p className="hero-tagline">Written in stars. <em>Built in code.</em></p>
            <p className="hero-description">Where cosmic curiosity meets human innovation. A community exploring the universe through science, engineering and technology.</p>
            <div className="hero-actions">
              <a className="button button--primary" href="#about">Explore Nexus <ArrowRight size={17} aria-hidden="true" /></a>
              <a className="button button--outline" href={club.recruitingUrl ?? '#contact'}>Join the club <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <div className="hero-visual" role="img" aria-label="A satellite with a dish and twin solar panels built from glowing zeros and ones">
            <div className="satellite-scene" ref={visual}>
              <OrbitalGuides />
              <img className={'satellite-fallback' + (ready && !reduced ? ' satellite-fallback--hidden' : '')} src="/images/satellite.webp" width="700" height="700" alt="" fetchPriority="high" />
              <div className={'hero-canvas' + (ready ? ' hero-canvas--ready' : '')}>
                {webgl && !reduced && <SceneBoundary onError={onSceneError}><Suspense fallback={null}><SatelliteScene progress={progress} pointer={pointer} compact={compact} active={visible && nearby} onReady={onReady} /></Suspense></SceneBoundary>}
              </div>
            </div>
          </div>
          <a ref={scrollCue} className="scroll-cue" href="#about"><span><ArrowDown size={15} aria-hidden="true" /></span>Scroll to explore</a>
        </div>
        <div ref={continuation} className="hero-continuation"><p>The universe is our laboratory.</p></div>
      </div>
    </section>
  )
}
