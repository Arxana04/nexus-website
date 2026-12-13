import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, X } from '../components/Icons'
import { events, eventCategories } from '../content'
import type { ClubEvent } from '../content'
import { SectionLabel } from '../components/Identity'
import { Section } from '../components/Section'

const filters = ['All events', 'Upcoming Events', 'Past Events', ...eventCategories] as const
type Filter = (typeof filters)[number]

function eventMatches(event: ClubEvent, filter: Filter) {
  if (filter === 'All events') return true
  if (filter === 'Upcoming Events') return event.status === 'upcoming'
  if (filter === 'Past Events') return event.status === 'past'
  return event.category === filter
}

function eventDate(event: ClubEvent) {
  if (!event.startsAt) return undefined
  const start = new Date(event.startsAt)
  const timeZone = event.timeZone ?? 'UTC'
  const date = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone })
  const clock = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', timeZone, timeZoneName: 'short' })
  const end = event.endsAt ? new Date(event.endsAt) : undefined
  const range = end && date.format(start) === date.format(end)
    ? clock.formatRange(start, end)
    : end ? clock.format(start) + ' – ' + date.format(end) + ', ' + clock.format(end) : clock.format(start)
  return date.format(start) + ' · ' + range
}

function eventStatus(event: ClubEvent) {
  if (event.status === 'preview') return 'Example event'
  if (event.status === 'past') return 'Past event'
  return event.registrationUrl ? 'Registration open' : 'Upcoming'
}

function EventFacts({ event }: { event: ClubEvent }) {
  const date = eventDate(event)
  return (
    <div className="event-facts">
      <span><CalendarDays size={14} aria-hidden="true" />{date && event.startsAt ? <time dateTime={event.startsAt}>{date}</time> : 'Date to be announced'}</span>
      {event.venue && <span><MapPin size={14} aria-hidden="true" />{event.venue}</span>}
    </div>
  )
}

function Countdown({ startsAt }: { startsAt: string }) {
  const [now, setNow] = useState(() => Date.now())
  const remaining = new Date(startsAt).getTime() - now
  useEffect(() => {
    if (remaining <= 0) return
    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(timer)
  }, [remaining])
  if (remaining <= 0) return null
  const minutes = Math.ceil(remaining / 60_000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  return <p className="event-countdown">Starts in {days > 0 ? days + 'd ' : ''}{hours % 24}h {minutes % 60}m</p>
}

function EventCard({ event, onSelect, featured }: { event: ClubEvent; onSelect: (event: ClubEvent, trigger: HTMLButtonElement) => void; featured?: boolean }) {
  return (
    <article className={'event-card' + (featured ? ' event-card--featured' : '')}>
      <div className="event-cover">
        <img src={event.image} alt={event.alt} width="880" height="510" loading="lazy" decoding="async" />
        <span className="event-status"><span aria-hidden="true" />{eventStatus(event)}</span>
      </div>
      <div className="event-body">
        <p className="event-category">{event.category}</p>
        <h3>{event.title}</h3>
        <EventFacts event={event} />
        {featured && event.status === 'upcoming' && event.startsAt && <Countdown startsAt={event.startsAt} />}
        <p>{event.summary}</p>
        <div className="event-actions">
          <button type="button" className="text-action" onClick={(click) => onSelect(event, click.currentTarget)} aria-label={'View details for ' + event.title}>View details <ArrowRight size={16} aria-hidden="true" /></button>
          {event.status === 'upcoming' && event.registrationUrl && <a className="button button--primary" href={event.registrationUrl}>Register <ArrowUpRight size={15} aria-hidden="true" /></a>}
        </div>
      </div>
    </article>
  )
}

export function Events() {
  const [filter, setFilter] = useState<Filter>('All events')
  const [selected, setSelected] = useState<ClubEvent | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const visible = events.filter((event) => eventMatches(event, filter))
  const featured = visible.find((event) => event.featured && event.status === 'upcoming')
    ?? visible.find((event) => event.featured && event.status === 'preview')
  const rest = visible.filter((event) => event !== featured)

  useLayoutEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal()
  }, [selected])

  function openEvent(event: ClubEvent, trigger: HTMLButtonElement) {
    opener.current = trigger
    setSelected(event)
  }

  return (
    <Section id="events">
      <div className="section-heading">
        <SectionLabel>02 / Mission Log</SectionLabel>
        <h2 id="events-title">Exploration <em>in motion.</em></h2>
        <p className="section-intro">From nights at the telescope to hands-on builds, see what a NEXUS event can look like.</p>
      </div>
      <div className="event-filters" role="group" aria-label="Filter events">
        {filters.map((value) => <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value}</button>)}
      </div>
      <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'event' : 'events'} in {filter.toLowerCase()}.</p>
      {featured && <EventCard key={featured.id} event={featured} onSelect={openEvent} featured />}
      {rest.length > 0 && <div className="event-grid">{rest.map((event) => <EventCard key={event.id} event={event} onSelect={openEvent} />)}</div>}
      {visible.length === 0 && <div className="empty-state"><CalendarDays size={21} aria-hidden="true" /><p>No events published in this category.</p><button type="button" className="text-action" onClick={() => setFilter('All events')}>Show all events <ArrowRight size={16} aria-hidden="true" /></button></div>}
      <dialog className="event-dialog" aria-labelledby="event-dialog-title" ref={dialog} onClose={() => {
        opener.current?.focus({ preventScroll: true })
        setSelected(null)
      }} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}>
        {selected && (
          <article>
            <button className="icon-button dialog-close" type="button" aria-label="Close event details" autoFocus onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
            <img src={selected.image} alt={selected.alt} width="720" height="400" />
            <div className="event-dialog-body">
              <p className="event-category">{selected.category} · {eventStatus(selected)}</p>
              <h2 id="event-dialog-title">{selected.title}</h2>
              <EventFacts event={selected} />
              <p>{selected.description}</p>
              {selected.schedule?.length ? <><h3>{selected.status === 'preview' ? 'Example schedule' : 'Schedule'}</h3><ol>{selected.schedule.map((item) => <li key={item}>{item}</li>)}</ol></> : null}
              {selected.eligibility && <><h3>Eligibility</h3><p>{selected.eligibility}</p></>}
              {selected.organizers && <><h3>Organizers</h3><p>{selected.organizers}</p></>}
              {selected.contact && <><h3>Event contact</h3><a href={'mailto:' + selected.contact}>{selected.contact}</a></>}
              <h3>Registration</h3>
              {selected.status === 'upcoming' && selected.registrationUrl ? <a className="button button--primary" href={selected.registrationUrl}>Register <ArrowUpRight size={15} aria-hidden="true" /></a>
                : <p>{selected.status === 'preview' ? 'This example shows a proposed event format. Registration is unavailable.' : 'Registration is currently closed.'}</p>}
              {selected.gallery?.length ? <div className="event-gallery">{selected.gallery.map(({ src, alt }) => <img key={src} src={src} alt={alt} loading="lazy" />)}</div> : null}
            </div>
          </article>
        )}
      </dialog>
    </Section>
  )
}
