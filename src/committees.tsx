import { CalendarDays, CodeXml, Handshake, Megaphone, MessagesSquare, Orbit, PenTool, Telescope, Truck, Wallet } from 'lucide-react'
import { SectionLabel } from './components/Identity'
import { renderPage } from './renderPage'
import './styles/committees.css'

const committees = [
  { name: 'Projects and Research Committee', members: 38, icon: Telescope },
  { name: 'Social Media Committee', members: 31, icon: MessagesSquare },
  { name: 'Marketing Committee', members: 30, icon: Megaphone },
  { name: 'Finance and Registrations Committee', members: 25, icon: Wallet },
  { name: 'Logistics Committee', members: 23, icon: Truck },
  { name: 'Graphic Design Committee', members: 18, icon: PenTool },
  { name: 'Sponsorships and Curations Committee', members: 14, icon: Handshake },
  { name: 'Web Development Committee', icon: CodeXml },
  { name: 'Events Committee 26–27', icon: CalendarDays },
]

function Committees() {
  return (
    <div className="container committee-page">
      <SectionLabel>NEXUS / Club directory</SectionLabel>
      <div className="committee-heading">
        <h1><img src="/images/committees-title.svg" width="918" height="84" alt="Committees" /></h1>
        <Orbit aria-hidden="true" strokeWidth={1} />
      </div>
      <ul className="committee-grid">
        {committees.map(({ name, icon: Icon, members }, index) => (
          <li key={name}>
            <Icon aria-hidden="true" size={28} strokeWidth={1.5} />
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <h2>{name}</h2>
            {members !== undefined && <p>{members} members</p>}
          </li>
        ))}
      </ul>
    </div>
  )
}

renderPage(<Committees />, 'committees')
