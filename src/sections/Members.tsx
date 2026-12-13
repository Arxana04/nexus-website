import { useState } from 'react'
import { Network, Rows3, UserRound } from '../components/Icons'
import { members, teams } from '../content'
import type { Member } from '../content'
import { ArrowLink, AtomMark, SectionLabel } from '../components/Identity'
import { Section } from '../components/Section'

const teamPositions = [[50, 14], [70, 19], [83, 34], [86, 59], [71, 78], [50, 86], [29, 78], [14, 59], [17, 34]]

function MemberProfile({ member }: { member: Member }) {
  return (
    <article className="member-profile">
      {member.photo ? <img src={member.photo} alt={member.name} width="420" height="480" loading="lazy" decoding="async" />
        : <div className="member-profile-icon"><UserRound size={38} aria-hidden="true" /></div>}
      <div><h4>{member.name}</h4><p className="member-role">{member.role}{member.department ? ' · ' + member.department : ''}</p><p>{member.biography}</p>
        {member.social?.map(({ label, url }) => <ArrowLink key={url} href={url}>{label}</ArrowLink>)}</div>
    </article>
  )
}

export function Members() {
  const [active, setActive] = useState(4)
  const [view, setView] = useState<'map' | 'list'>('map')
  const selected = teams[active]
  const teamMembers = members.filter(({ team }) => team === selected.name)
  const leadership = members.filter(({ featured }) => featured)

  return (
    <Section id="members">
      <div className="section-heading">
        <SectionLabel>03 / Our Constellation</SectionLabel>
        <h2 id="members-title">Individual stars.<br /><em>One constellation.</em></h2>
        <p className="section-intro">Meet the teams behind NEXUS, from the people building prototypes to those who get us out under the night sky.</p>
      </div>
      {leadership.length > 0 && <div className="leadership"><h3>Leadership</h3><div className="profiles">{leadership.map((member) => <MemberProfile key={member.name} member={member} />)}</div></div>}
      <div className="team-panel">
        <div className="team-visual">
          <div className="view-controls" role="group" aria-label="Team view">
            <button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}><Network size={14} aria-hidden="true" />Constellation</button>
            <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}><Rows3 size={14} aria-hidden="true" />List</button>
          </div>
          {view === 'map' ? (
            <div className="team-map" role="group" aria-label="Choose a team">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <ellipse cx="50" cy="50" rx="43" ry="42" className="team-guide" />
                <polygon points={teamPositions.map((position) => position.join(',')).join(' ')} className="team-edges" />
                {teamPositions.map(([x, y], index) => <line key={index} x1="50" y1="50" x2={x} y2={y} pathLength="1" className={active === index ? 'team-line team-line--active' : 'team-line'} style={{ animationDelay: index * 50 + 'ms' }} />)}
              </svg>
              <div className="map-core" aria-hidden="true"><AtomMark size={40} /></div>
              {teams.map(({ name }, index) => <button type="button" key={name} className="team-node" aria-label={name} aria-pressed={index === active} aria-controls="team-detail" onClick={() => setActive(index)} style={{ left: teamPositions[index][0] + '%', top: teamPositions[index][1] + '%' }}><span aria-hidden="true" /> <span className="team-node-label" aria-hidden="true">{name}</span></button>)}
            </div>
          ) : (
            <div className="team-list" role="group" aria-label="Choose a team">
              {teams.map(({ name }, index) => <button type="button" key={name} aria-pressed={index === active} aria-controls="team-detail" onClick={() => setActive(index)}>{name}</button>)}
            </div>
          )}
        </div>
        <div className="team-detail" id="team-detail">
          <div className="team-detail-copy" aria-live="polite"><p className="event-category">Club team</p><h3>{selected.name}</h3><p>{selected.description}</p>
            {teamMembers.length === 0 && <p className="content-note">No public member profiles yet.</p>}
          </div>
          {teamMembers.length > 0 && <div className="profiles">{teamMembers.map((member) => <MemberProfile key={member.name} member={member} />)}</div>}
        </div>
      </div>
    </Section>
  )
}
