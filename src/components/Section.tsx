import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { useReducedMotion } from '../hooks'

export function Section({ id, children }: { id: 'about' | 'events' | 'members' | 'contact'; children: ReactNode }) {
  const section = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const element = section.current
    if (!element || reduced) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      element.classList.add('section--entered')
      observer.disconnect()
    }, { threshold: .09 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [reduced])

  return (
    <section id={id} className={'section section--' + id} aria-labelledby={id + '-title'} tabIndex={-1} ref={section}>
      <div className="container">{children}</div>
    </section>
  )
}
