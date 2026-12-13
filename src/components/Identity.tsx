import { MoveUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

export function AtomMark({ size = 33 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 40 40" fill="none">
      <g stroke="currentColor" strokeWidth="1.3">
        <ellipse cx="20" cy="20" rx="16.5" ry="6.4" />
        <ellipse cx="20" cy="20" rx="16.5" ry="6.4" transform="rotate(60 20 20)" />
        <ellipse cx="20" cy="20" rx="16.5" ry="6.4" transform="rotate(-60 20 20)" />
      </g>
      <circle cx="20" cy="20" r="2.65" fill="currentColor" />
    </svg>
  )
}

export function Wordmark({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) {
  return (
    <a className="wordmark" href="/#home" onClick={onNavigate} aria-label="NEXUS home">
      <img src={compact ? '/images/nexus-logo.svg#wordmark' : '/images/nexus-logo.svg'} width="802" height="454" alt="NEXUS" />
    </a>
  )
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="section-label"><span aria-hidden="true" />{children}</p>
}

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className="arrow-link" href={href}>{children}<MoveUpRight size={15} aria-hidden="true" /></a>
}
