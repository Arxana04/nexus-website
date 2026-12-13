import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react'
import { club, navigation } from '../content'
import type { SectionId } from '../content'
import { ArrowLink, Wordmark } from './Identity'

const homeSections = navigation.filter(({ id }) => id !== 'committees')
function destination(id: SectionId) {
  return id === 'committees' ? '/committees/' : '/#' + id
}

export function Navigation({ directory }: { directory: boolean }) {
  const [active, setActive] = useState<SectionId>(directory ? 'committees' : 'home')
  const [scrolled, setScrolled] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const rail = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const sections = homeSections.flatMap(({ id }) => {
      const section = document.getElementById(id)
      return section ? [{ id, section }] : []
    })
    let frame = 0
    function update() {
      setScrolled(window.scrollY > 35)
      if (directory) return
      const threshold = Math.min(230, window.innerHeight * .32)
      const current = sections.findLast(({ section }) => section.getBoundingClientRect().top <= threshold)
      const bottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2
      setActive(bottom ? 'contact' : current?.id ?? 'home')
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      rail.current?.style.setProperty('--page-progress', maxScroll > 0 ? String(window.scrollY / maxScroll) : '0')
    }
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const layout = new ResizeObserver(schedule)
    layout.observe(document.documentElement)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      layout.disconnect()
    }
  }, [directory])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 801px)')
    function closeDrawer() {
      if (desktop.matches) drawer.current?.close()
    }
    desktop.addEventListener('change', closeDrawer)
    return () => desktop.removeEventListener('change', closeDrawer)
  }, [])

  function showDrawer() {
    drawer.current?.showModal()
    setOpen(true)
  }
  function navigateFromDrawer(id: SectionId) {
    drawer.current?.close()
    requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }))
  }

  function handleClose() {
    setOpen(false)
    opener.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={() => document.getElementById('main-content')?.focus({ preventScroll: true })}>Skip to content</a>
      <header className={scrolled ? 'site-header site-header--scrolled' : 'site-header'}>
        <div className="header-inner">
          <Wordmark compact />
          <nav className="desktop-navigation" aria-label="Main navigation">
            {navigation.map(({ id, label }) => <a key={id} href={destination(id)} aria-current={active === id ? (directory ? 'page' : 'location') : undefined}>{label}</a>)}
          </nav>
          {club.recruitingUrl ? <ArrowLink href={club.recruitingUrl}>Join Nexus</ArrowLink> : <ArrowLink href="/#contact">Get in touch</ArrowLink>}
          <button ref={opener} type="button" className="icon-button menu-opener" aria-label="Open navigation" aria-haspopup="dialog" aria-controls="mobile-navigation" aria-expanded={open} onClick={showDrawer}><Menu aria-hidden="true" /></button>
        </div>
      </header>
      <dialog ref={drawer} id="mobile-navigation" className="mobile-navigation" aria-label="Site navigation" onClose={handleClose}>
        <div className="mobile-navigation__header"><Wordmark compact onNavigate={() => navigateFromDrawer('home')} /><button className="icon-button" type="button" aria-label="Close navigation" autoFocus onClick={() => drawer.current?.close()}><X aria-hidden="true" /></button></div>
        <nav aria-label="Main navigation">
          {navigation.map(({ id, label }, index) => <a key={id} href={destination(id)} aria-current={active === id ? (directory ? 'page' : 'location') : undefined} onClick={() => navigateFromDrawer(id)}><span aria-hidden="true">0{index + 1}</span>{label}<ArrowUpRight size={22} aria-hidden="true" /></a>)}
        </nav>
      </dialog>
      {!directory && <nav className="scroll-rail" aria-label="Section progress" ref={rail}>
        {homeSections.map(({ id, label }) => <a key={id} aria-label={label} href={'#' + id} aria-current={active === id ? 'location' : undefined}><span>{label}</span></a>)}
      </nav>}
    </>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-upper">
          <div><Wordmark /><p>A student-led space science and technology club.</p></div>
          <div className="footer-links">
            <nav aria-label="Footer navigation">{navigation.filter(({ id }) => id !== 'home').map(({ id, label }) => <a key={id} href={destination(id)}>{label}</a>)}</nav>
            {(club.email || club.channels.length > 0) && <div className="footer-channels">
              {club.email && <a href={'mailto:' + club.email}>{club.email}</a>}
              {club.channels.map(({ label, url }) => <ArrowLink key={url} href={url}>{label}</ArrowLink>)}
            </div>}
          </div>
          <a className="back-to-top icon-button" href="#root" aria-label="Back to top"><ArrowUp size={19} aria-hidden="true" /></a>
        </div>
        <div className="footer-bottom"><p>© {new Date().getFullYear()} NEXUS.</p>{club.privacyUrl && <a href={club.privacyUrl}>Privacy policy</a>}<p>The infinite awaits.</p></div>
      </div>
    </footer>
  )
}
