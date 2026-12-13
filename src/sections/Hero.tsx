import { useEffect, useRef } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Plus, Sparkles } from 'lucide-react'
import { CampusScene } from '../components/CampusScene'
import { club } from '../content'
import { useMedia, useReducedMotion } from '../hooks'

export function Hero() {
  const stage = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const visual = useRef<HTMLElement>(null)
  const continuation = useRef<HTMLDivElement>(null)
  const scrollCue = useRef<HTMLAnchorElement>(null)
  const progress = useRef(0)
  const reduced = useReducedMotion()
  const compact = useMedia('(max-width: 760px)')

  useEffect(() => {
    if (reduced) return
    const element = stage.current
    if (!element) return
    let disposed = false
    let cleanup: (() => void) | undefined
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed) return
      gsap.registerPlugin(ScrollTrigger)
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
          .to('.campus-caption', { autoAlpha: 0, duration: .16 }, .1)
          .to(visual.current, { xPercent: compact ? 0 : -35, yPercent: compact ? -48 : -5, duration: .55 }, .16)
          .to(visual.current, { opacity: .30, duration: .38 }, .62)
          .fromTo(continuation.current, { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: .21 }, .72)
          .to({}, { duration: .07 })
      }, element)
      cleanup = () => handle.revert()
    }).catch(() => {
      // Keep the unpinned campus visible if scroll animation modules cannot load.
      cleanup?.()
      progress.current = 0
    })
    return () => { disposed = true; cleanup?.(); progress.current = 0 }
  }, [compact, reduced])

  return (
    <section className="hero" id="home" aria-labelledby="hero-title" tabIndex={-1}>
      <div className="hero-stage" ref={stage}>
        <div className="hero-inner container">
          <div className="hero-copy" ref={copy}>
            <p className="hero-kicker"><Sparkles size={14} aria-hidden="true" /><span>Space / Science / Technology</span></p>
            <h1 id="hero-title">NEXUS</h1>
            <p className="hero-tagline">Written in stars. <em>Built in code.</em></p>
            <p className="hero-description">Where cosmic curiosity meets human innovation. A community exploring the universe through science, engineering and technology.</p>
            <div className="hero-actions">
              <a className="button button--primary" href="#about">Explore Nexus <ArrowRight size={17} aria-hidden="true" /></a>
              <a className="button button--outline" href={club.recruitingUrl ?? '#contact'}>Join the club <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <figure className="hero-visual" ref={visual}>
            <CampusScene progress={progress} />
            <figcaption className="campus-caption"><Plus size={12} aria-hidden="true" />Manipal University Jaipur</figcaption>
          </figure>
          <a ref={scrollCue} className="scroll-cue" href="#about"><span><ArrowDown size={15} aria-hidden="true" /></span>Scroll to explore</a>
        </div>
        <div ref={continuation} className="hero-continuation"><p>The universe is our laboratory.</p></div>
      </div>
    </section>
  )
}
