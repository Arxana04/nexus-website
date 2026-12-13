import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, AudioLines, CircleAlert, Radio, Send } from '../components/Icons'
import { club } from '../content'
import { ArrowLink, SectionLabel } from '../components/Identity'
import { Section } from '../components/Section'
import { nexusBytes } from '../components/binary'
import { usePageVisible, useReducedMotion } from '../hooks'

type Message = { name: string; email: string; subject: string; message: string }
type Errors = Partial<Record<keyof Message, string>>

function validate(message: Message, form: HTMLFormElement) {
  const errors: Errors = {}
  const email = form.elements.namedItem('email') as HTMLInputElement
  if (!message.name) errors.name = 'Enter your full name.'
  if (!email.validity.valid || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(message.email)) errors.email = 'Enter a valid email address.'
  if (!message.subject) errors.subject = 'Enter a subject.'
  if (!message.message) errors.message = 'Enter a message.'
  for (const key of Object.keys(message) as (keyof Message)[]) {
    const field = form.elements.namedItem(key) as HTMLInputElement | HTMLTextAreaElement
    if (message[key].length > field.maxLength) errors[key] = 'Use ' + field.maxLength + ' characters or fewer.'
  }
  return errors
}

function readMessage(form: HTMLFormElement): Message {
  const data = new FormData(form)
  const value = (key: keyof Message) => String(data.get(key) ?? '').trim()
  return { name: value('name'), email: value('email'), subject: value('subject'), message: value('message') }
}

const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim()
const fields = [
  { id: 'name', label: 'Full name', placeholder: 'Your name', autoComplete: 'name', max: 100 },
  { id: 'email', label: 'Email address', placeholder: 'you@example.com', autoComplete: 'email', max: 254 },
  { id: 'subject', label: 'Subject', placeholder: 'What’s on your mind?', max: 120 },
] as const

function SignalDiagram() {
  const diagram = useRef<HTMLDivElement>(null)
  const [byte, setByte] = useState(0)
  const reduced = useReducedMotion()
  const visible = usePageVisible()

  useEffect(() => {
    if (reduced || !visible || !diagram.current) return
    let timer: number | undefined
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry.isIntersecting) {
        timer = window.setInterval(() => setByte((value) => (value + 1) % nexusBytes.length), 3400)
      }
    })
    observer.observe(diagram.current)
    return () => {
      clearInterval(timer)
      observer.disconnect()
    }
  }, [reduced, visible])

  return (
    <div ref={diagram} className="signal-diagram" aria-hidden="true">
      <svg viewBox="0 0 340 210" fill="none">
        <defs><radialGradient id="signal-glow"><stop stopColor="var(--accent-strong)" stopOpacity=".34" /><stop offset="1" stopColor="var(--accent-strong)" stopOpacity="0" /></radialGradient></defs>
        <circle cx="140" cy="105" r="105" fill="url(#signal-glow)" />
        <g stroke="var(--accent)" strokeOpacity=".3">
          <circle cx="140" cy="105" r="92" strokeDasharray="2 4" /><circle cx="140" cy="105" r="74" /><circle cx="140" cy="105" r="52" /><circle cx="140" cy="105" r="29" />
          <path d="M140 3v204m-104-102h209M68 33l144 144m0-144L68 177" strokeOpacity=".15" />
          <path d="M171 61 223 36h81m-95 110 24 19h71" />
        </g>
        <g className="signal-pulse" stroke="var(--accent-strong)"><circle cx="140" cy="105" r="52" /></g>
        <g fill="var(--silver)"><circle cx="171" cy="61" r="2.3" /><circle cx="209" cy="146" r="2.1" /><circle cx="64" cy="86" r="1.7" opacity=".6" /><circle cx="230" cy="128" r="1.8" opacity=".5" /></g>
        <path d="M100 87a44 44 0 0 1 51-24m47 49a59 59 0 0 1-51 51" stroke="var(--accent)" strokeOpacity=".66" />
      </svg>
      <Radio className="signal-icon" size={25} />
      <span>{nexusBytes[byte]}</span>
    </div>
  )
}

function ContactForm() {
  const [result, setResult] = useState<'demo' | 'error' | 'success' | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [isSubmitting, setSubmitting] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    const form = event.currentTarget
    const message = readMessage(form)
    const issues = validate(message, form)
    setResult(null)
    setErrors(issues)
    const first = Object.keys(issues)[0]
    if (first) {
      const field = form.elements.namedItem(first)
      if (field instanceof HTMLElement) field.focus()
      return
    }
    if (!endpoint) {
      setResult('demo')
      return
    }

    setSubmitting(true)
    try {
      const url = new URL(endpoint, window.location.origin)
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid contact endpoint.')
      const response = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'omit', redirect: 'error', body: JSON.stringify(message), signal: AbortSignal.timeout(15000),
      })
      if (!response.ok || (await response.json()).received !== true) throw new Error('Unconfirmed delivery.')
      setResult('success')
      form.reset()
    } catch {
      setResult('error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="contact-form" noValidate onSubmit={submit} onInput={({ currentTarget }) => {
      setResult(null)
      if (Object.keys(errors).length) setErrors(validate(readMessage(currentTarget), currentTarget))
    }}>
      {!endpoint && <div className="demo-note" id="form-demo"><CircleAlert size={15} aria-hidden="true" />Demo form. Messages stay on this page.</div>}
      <div className="form-fields">
        {fields.map(({ id, label, placeholder, max, ...options }) => (
          <div className={'form-field form-field--' + id} key={id}>
            <label htmlFor={'contact-' + id}>{label}</label>
            <input id={'contact-' + id} type={id === 'email' ? 'email' : 'text'} required maxLength={max} placeholder={placeholder} aria-invalid={Boolean(errors[id])} aria-describedby={errors[id] ? id + '-error' : undefined} {...options} name={id} />
            {errors[id] && <p className="field-error" id={id + '-error'}>{errors[id]}</p>}
          </div>
        ))}
        <div className="form-field form-field--message">
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" rows={5} required maxLength={2000} placeholder="Tell us what you’d like to explore." aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'message-error' : undefined} name="message" />
          {errors.message && <p className="field-error" id="message-error">{errors.message}</p>}
        </div>
      </div>
      <div className="form-submit">
        <button type="submit" className="button button--primary" disabled={isSubmitting} aria-describedby={!endpoint ? 'form-demo' : undefined}>{isSubmitting ? 'Transmitting…' : 'Transmit message'} <Send size={15} aria-hidden="true" /></button>
        {endpoint && <p className="privacy-note">{club.privacyUrl ? <a href={club.privacyUrl}>Privacy policy</a> : 'Share only the information needed for your enquiry.'}</p>}
      </div>
      <div className="form-status" role="status">
        {result === 'demo' && 'All fields passed validation. Demo mode keeps the message here.'}
        {result === 'success' && 'Your message was received.'}
        {result === 'error' && <span className="field-error">We couldn’t confirm delivery. Your message is still here and you can try again.</span>}
      </div>
    </form>
  )
}

export function Contact() {
  const hasContact = club.email || club.institution || club.address || club.channels.length > 0
  return (
    <Section id="contact">
      <div className="contact-layout">
        <div className="contact-copy">
          <SectionLabel>04 / Establish Connection</SectionLabel>
          <h2 id="contact-title">Transmit<br />your <em>signal.</em></h2>
          <p className="section-intro">Curious about joining, planning an event or building something with NEXUS? We’d like to hear from you.</p>
          <div className="contact-channel">
            <p className="event-category"><AudioLines size={14} aria-hidden="true" /> Contact channels</p>
            {hasContact ? (
              <ul>
                {club.email && <li><a href={'mailto:' + club.email}>{club.email} <ArrowUpRight size={14} aria-hidden="true" /></a></li>}
                {club.institution && <li>{club.institution}</li>}
                {club.address && <li>{club.address}</li>}
                {club.channels.map(({ label, url }) => <li key={url}><ArrowLink href={url}>{label}</ArrowLink></li>)}
              </ul>
            ) : <p>Official contact details pending.</p>}
          </div>
          <SignalDiagram />
        </div>
        <ContactForm />
      </div>
    </Section>
  )
}
