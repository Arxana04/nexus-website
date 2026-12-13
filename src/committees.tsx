import { OrbitalGuides } from './components/OrbitalGuides'
import { useEffect, useState } from 'react'
import { SectionLabel } from './components/Identity'
import { useReducedMotion } from './hooks'
import './styles/committees.css'

interface Committee {
  name: string
  members?: number
  x: number
  y: number
  description: string
  heads: { name: string; photo?: string }[]
}

// Head names are sample data until the club supplies its roster.
const committees: Committee[] = [
  {
    name: 'Projects and Research Committee', members: 38, x: 243, y: 195,
    heads: [{ name: 'Aarav Mehta' }],
    description: 'Members turn questions about space and technology into experiments, build prototypes and share their findings with the club.',
  },
  {
    name: 'Social Media Committee', members: 31, x: 204, y: 140,
    heads: [{ name: 'Isha Kapoor' }],
    description: 'The team shares project updates, event highlights and stories from the people behind NEXUS on the club’s social channels.',
  },
  {
    name: 'Marketing Committee', members: 30, x: 313, y: 137,
    heads: [{ name: 'Rohan Shah' }],
    description: 'Members plan campus campaigns and reach out to students who might enjoy an upcoming workshop, talk or observing night.',
  },
  {
    name: 'Finance and Registrations Committee', members: 25, x: 320, y: 80,
    heads: [{ name: 'Ananya Rao' }],
    description: 'The team prepares event budgets, tracks expenses and manages participant registrations and check-in lists.',
  },
  {
    name: 'Logistics Committee', members: 23, x: 343, y: 39,
    heads: [{ name: 'Kabir Patel' }],
    description: 'Members arrange venues and equipment, set up activity spaces and make sure each team has what it needs on event day.',
  },
  {
    name: 'Graphic Design Committee', members: 18, x: 371, y: 318,
    heads: [{ name: 'Diya Nair' }],
    description: 'Designers create posters, social graphics and illustrations that explain space science and give NEXUS events a visual identity.',
  },
  {
    name: 'Sponsorships and Curations Committee', members: 14, x: 191, y: 265,
    heads: [{ name: 'Arjun Joshi' }],
    description: 'Members connect with potential sponsors and help select speakers, topics and collaborations for club programmes.',
  },
  {
    name: 'Web Development Committee', x: 126, y: 301,
    heads: [{ name: 'Mira Verma' }],
    description: 'Developers build and maintain the NEXUS website, from interactive visualisations to event pages that work across devices.',
  },
  {
    name: 'Events Committee 26–27', x: 50, y: 306,
    heads: [{ name: 'Aditya Sen' }],
    description: 'The 2026–27 team plans workshops, talks and stargazing sessions, coordinates volunteers and guides participants through each activity.',
  },
]

function Constellation({ active }: { active: number }) {
  return (
    <div className="committee-sky" aria-hidden="true">
      <OrbitalGuides />
      <svg className="committee-stars" viewBox="0 0 420 360" fill="none">
        <path d="M50 306L126 301 191 265 243 195 313 137 320 80 330 60 343 39M204 140L243 195 303 250 371 318"
          stroke="#b6cfff" strokeWidth="1.4" strokeOpacity=".78" />
        <g fill="#e5edff"><circle cx="330" cy="60" r="2" /><circle cx="303" cy="250" r="2" /></g>
        {committees.map(({ name, x, y }, index) => (
          <g key={name} transform={`translate(${x} ${y})`}>
            <g className={active === index ? 'sky-star is-active' : 'sky-star'}>
              <circle r="4" />
              <path d="M0 -17L2 -2 14 0 2 2 0 17 -2 2 -14 0 -2 -2Z" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  )
}

function CommitteeDetails({ committee, active }: { committee: Committee; active: boolean }) {
  const { name, members, description, heads } = committee
  return (
    <div className="committee-profile" inert={!active}>
      <h2>{name}</h2>
      <p>{description}</p>
      {members && <small>{members} members</small>}
      <div className="committee-heads">
        {heads.map(head => (
          <div className="committee-head" key={head.name}>
            {head.photo
              ? <img className="head-photo" src={head.photo} width="72" height="72" alt="" />
              : <span className="head-photo" aria-hidden="true" />}
            <div><small>Committee head</small><strong>{head.name}</strong></div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Committees() {
  const reducedMotion = useReducedMotion()
  const [tick, setTick] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [preview, setPreview] = useState<number | null>(null)

  const active = preview ?? selected ?? 0

  useEffect(() => {
    if (reducedMotion) return
    // Start each row one tick later, then count up to its own position.
    const timers = Array.from({ length: committees.length * 2 - 1 }, (_, i) =>
      window.setTimeout(() => setTick(i + 1), 180 + i * 85)
    )
    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [reducedMotion])

  return (
    <div className="container committee-page">
      <SectionLabel>NEXUS / Club directory</SectionLabel>
      <h1><img src="/images/committees-title.svg" width="918" height="84" alt="Committees" /></h1>
      <div className="committee-layout">
        <div className="committee-track">
          <span className="committee-cursor" aria-hidden="true"
            style={{ top: ((active + .5) / committees.length * 100) + '%' }} />
          <ol className="committee-list" onPointerLeave={() => setPreview(null)}>
            {committees.map(({ name }, index) => {
              const number = reducedMotion ? index + 1 : Math.min(index + 1, Math.max(0, tick - index))
              return (
                <li key={name}>
                  <button type="button" aria-controls="committee-details" aria-label={name} aria-pressed={selected === index}
                    className={active === index ? 'is-lit' : undefined}
                    onPointerEnter={event => { if (event.pointerType === 'mouse') setPreview(index) }}
                    onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setPreview(index) }}
                    onBlur={() => setPreview(null)}
                    onClick={() => setSelected(previous => previous === index ? null : index)}>
                    <span className="committee-dot" aria-hidden="true" />
                    <span className="committee-number" aria-hidden="true">{String(number).padStart(2, '0')}</span>
                    <span>{name.replace(' Committee', '').replace(' and ', ' & ')}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
        <Constellation active={active} />
        <aside className="committee-details" id="committee-details" aria-live="polite" aria-atomic="true">
          {committees.map((committee, index) => (
            <CommitteeDetails key={committee.name} committee={committee} active={index === active} />
          ))}
        </aside>
      </div>
    </div>
  )
}
