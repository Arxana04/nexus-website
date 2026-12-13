import { OrbitalGuides } from '../components/OrbitalGuides'
import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight } from '../components/Icons'
import { club } from '../content'
import { useMedia, usePageVisible, useReducedMotion } from '../hooks'

const SatelliteScene = lazy(() => import('../components/SatelliteScene'))

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.failed ? null : this.props.children }
}

export function Hero() {
  const stage = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const visual = useRef<HTMLDivElement>(null)
  const continuation = useRef<HTMLDivElement>(null)
  const scrollCue = useRef<HTMLAnchorElement>(null)
  const progress = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })
  const [ready, setReady] = useState(false)
  const [nearby, setNearby] = useState(true)
  const reduced = useReducedMotion()
  const compact = useMedia('(max-width: 760px)')
  const visible = usePageVisible()

  const onSceneError = useCallback(() => setReady(false), [])

  useEffect(() => {
    const element = stage.current
    if (!element) return
    const io = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), { threshold: .02 })
    io.observe(element)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    const element = stage.current!
    const hero = element.parentElement!
    if (!ready || reduced) return

    // A sticky stage and a spacer supply the scroll distance without reparenting React nodes.
    const target = document.getElementById(location.hash.slice(1))
    const anchored = target?.matches('.section') && Math.abs(target.getBoundingClientRect().top) < 130
    hero.classList.add('hero--animated')
    if (anchored) target?.scrollIntoView({ behavior: 'instant' })
    let frame = 0
    function update() {
      frame = 0
      const distance = hero.offsetHeight - element.offsetHeight
      const p = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / Math.max(1, distance)))
      progress.current = p
      const span = (start: number, duration: number) => Math.min(1, Math.max(0, (p - start) / duration))
      const fade = span(0, .32)
      const move = span(.16, .55)
      const reveal = span(.72, .21)
      function style(node: HTMLElement, opacity: number, transform = '') {
        node.style.opacity = String(opacity)
        node.style.visibility = opacity > 0 ? 'visible' : 'hidden'
        node.style.transform = transform
      }
      style(copy.current!, 1 - fade, 'translateY(' + (-82 * fade) + 'px)')
      style(scrollCue.current!, 1 - span(0, .18))
      style(visual.current!, 1 - .7 * span(.62, .38),
        'translate(' + (compact ? 0 : -39 * move) + '%, ' + ((compact ? -64 : -5) * move) + '%)')
      style(continuation.current!, reveal, 'translateY(' + (32 * (1 - reveal)) + 'px)')
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      progress.current = 0
      hero.classList.remove('hero--animated')
      for (const ref of [copy, scrollCue, visual, continuation]) ref.current?.removeAttribute('style')
    }
  }, [compact, ready, reduced])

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
                {!reduced && <SceneBoundary onError={onSceneError}><Suspense fallback={null}><SatelliteScene progress={progress} pointer={pointer} compact={compact} active={visible && nearby} onReady={setReady} /></Suspense></SceneBoundary>}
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
