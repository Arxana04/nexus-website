import { useRef, useState } from 'react'
import { SectionLabel } from './components/Identity'
import './styles/committees.css'

const committees = [
  {
    name: 'Projects and Research Committee', members: 38, x: 243, y: 195,
    description: 'Members turn questions about space and technology into experiments, build prototypes and share their findings with the club.',
  },
  {
    name: 'Social Media Committee', members: 31, x: 204, y: 140,
    description: 'The team shares project updates, event highlights and stories from the people behind NEXUS on the club’s social channels.',
  },
  {
    name: 'Marketing Committee', members: 30, x: 313, y: 137,
    description: 'Members plan campus campaigns and reach out to students who might enjoy an upcoming workshop, talk or observing night.',
  },
  {
    name: 'Finance and Registrations Committee', members: 25, x: 320, y: 80,
    description: 'The team prepares event budgets, tracks expenses and manages participant registrations and check-in lists.',
  },
  {
    name: 'Logistics Committee', members: 23, x: 343, y: 39,
    description: 'Members arrange venues and equipment, set up activity spaces and make sure each team has what it needs on event day.',
  },
  {
    name: 'Graphic Design Committee', members: 18, x: 371, y: 318,
    description: 'Designers create posters, social graphics and illustrations that explain space science and give NEXUS events a visual identity.',
  },
  {
    name: 'Sponsorships and Curations Committee', members: 14, x: 191, y: 265,
    description: 'Members connect with potential sponsors and help select speakers, topics and collaborations for club programmes.',
  },
  {
    name: 'Web Development Committee', x: 126, y: 301,
    description: 'Developers build and maintain the NEXUS website, from interactive visualisations to event pages that work across devices.',
  },
  {
    name: 'Events Committee 26–27', x: 50, y: 306,
    description: 'The 2026–27 team plans workshops, talks and stargazing sessions, coordinates volunteers and guides participants through each activity.',
  },
]

function Cygnus({ selected, onSelect }: { selected: number | null; onSelect: (index: number) => void }) {
  const current = selected === null ? null : committees[selected]
  return (
    <figure className="cygnus" aria-label="Cygnus constellation">
      <div className="cygnus-map">
        <svg viewBox="0 0 420 360" fill="none" aria-hidden="true">
          <g stroke="#9dbaff" strokeWidth=".6" opacity=".22">
            <circle cx="216" cy="182" r="162" strokeDasharray="1 6" />
            <circle cx="216" cy="182" r="145" opacity=".45" />
            <path d="M216 12v16m0 308v16M46 182h16m308 0h16" />
          </g>
          <path d="M50 306L126 301 191 265 243 195 313 137 320 80 330 60 343 39M204 140L243 195 303 250 371 318"
            stroke="#b6cfff" strokeWidth="1.2" strokeOpacity=".78" />
          <g fill="#e5edff"><circle cx="330" cy="60" r="1.7" /><circle cx="303" cy="250" r="2" /></g>
        </svg>
        {committees.map(({ name, x, y }, index) => (
          <button key={name} type="button" className="cygnus-star" aria-label={name}
            aria-pressed={selected === index} aria-controls={'details-' + index}
            style={{ left: x / 420 * 100 + '%', top: y / 360 * 100 + '%', animationDelay: -index * .53 + 's' }}
            onClick={() => onSelect(index)}>
            <span />
          </button>
        ))}
      </div>
      <figcaption>
        <strong>Cygnus</strong>
        <span aria-live="polite">{current?.name ?? 'Select a committee to light up its star'}</span>
      </figcaption>
    </figure>
  )
}

export function Committees() {
  const [selected, setSelected] = useState<number | null>(null)
  const [preview, setPreview] = useState<number | null>(null)

  const list = useRef<HTMLUListElement>(null)

  function select(index: number) {
    setPreview(null)
    setSelected(previous => previous === index ? null : index)
  }

  function selectStar(index: number) {
    select(index)
    const row = list.current?.children[index]
    if (!row || selected === index) return
    // Wait for the accordion to settle so the selected description clears the sticky map.
    requestAnimationFrame(async () => {
      const transitions = list.current?.getAnimations({ subtree: true }) ?? []
      await Promise.allSettled(transitions.map(animation => animation.finished))
      if (row.querySelector('[aria-expanded="true"]')) row.scrollIntoView({ block: 'nearest' })
    })
  }

  return (
    <div className="container committee-page">
      <SectionLabel>NEXUS / Club directory</SectionLabel>
      <h1><img src="/images/committees-title.svg" width="918" height="84" alt="Committees" /></h1>
      <div className="committee-layout">
        <ul ref={list} className="committee-list" onPointerLeave={() => setPreview(null)}>
          {committees.map(({ name, description, members }, index) => {
            const active = selected === index
            const expanded = active || preview === index
            return (
              <li key={name} className={active ? 'is-selected' : undefined}
                onPointerMove={event => {
                  if (event.pointerType === 'mouse' && preview !== index) setPreview(index)
                }}>
                <h2>
                  <button type="button" aria-expanded={expanded} aria-controls={'details-' + index}
                    onClick={() => select(index)}>
                    <span aria-hidden="true">0{index + 1}</span>
                    {name}
                    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" aria-hidden="true">
                      <path d="M3 10H17M10 3V17" />
                    </svg>
                  </button>
                </h2>
                <div className="committee-details" id={'details-' + index} aria-hidden={!expanded}>
                  <div>
                    <p>{description}</p>
                    {members !== undefined && <small>{members} members</small>}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        <Cygnus selected={selected} onSelect={selectStar} />
      </div>
    </div>
  )
}
