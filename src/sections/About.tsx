import { useId, useState } from 'react'
import { Crosshair } from '../components/Icons'
import { club, disciplines } from '../content'
import { AtomMark, SectionLabel } from '../components/Identity'
import { Section } from '../components/Section'

function DisciplineMap() {
  const [selected, select] = useState<number>(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const label = useId()
  const active = hovered ?? selected
  const current = disciplines[active]

  return (
    <div className="discipline-card">
      <div className="diagram-label"><Crosshair size={14} aria-hidden="true" /> Discipline constellation</div>
      <div className="discipline-map" aria-label="Explore disciplines">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <g className="discipline-orbits"><ellipse cx="50" cy="48" rx="35" ry="33" /><ellipse cx="50" cy="48" rx="45" ry="42" /></g>
          <path className="discipline-edges" d="M50 12 79 26 85 56 65 82 34 82 15 56 21 26Z" />
          {disciplines.map(({ name, position: [left, top] }, index) => <path key={name} className={'discipline-edge' + (active === index ? ' discipline-edge--active' : '')} pathLength="1" d={`M50 48 ${left} ${top}`} style={{ animationDelay: index * 65 + 'ms' }} />)}
        </svg>
        <div className="map-core" aria-hidden="true"><AtomMark size={37} /></div>
        {disciplines.map(({ name, position: [left, top] }, index) => (
          <button className="map-node" type="button" style={{ left: left + '%', top: top + '%' }} key={name}
            aria-pressed={selected === index} aria-controls={label} data-active={active === index}
            onFocus={() => select(index)} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(index) }} onPointerLeave={() => setHovered(null)} onClick={() => select(index)}>
            <span className="map-node__dot" aria-hidden="true" /><span className="map-node__name">{name}</span>
          </button>
        ))}
      </div>
      <p className="diagram-description" id={label} aria-live="polite"><strong>{current.name}</strong><span>{current.description}</span></p>
    </div>
  )
}

export function About() {
  return (
    <Section id="about">
      <div className="about-layout">
        <div className="about-copy">
          <SectionLabel>01 / Our Origin</SectionLabel>
          <h2 id="about-title">Curiosity is<br />our <em>gravity.</em></h2>
          <p className="section-intro">{club.introduction}</p>
          <p className="content-note">Draft club statement</p>
          <div className="editorial-notes">
            <div><h3><span aria-hidden="true">01</span> Our mission</h3><p>{club.mission}</p></div>
            <div><h3><span aria-hidden="true">02</span> Our vision</h3><p>{club.vision}</p></div>
          </div>
        </div>
        <DisciplineMap />
      </div>
    </Section>
  )
}
