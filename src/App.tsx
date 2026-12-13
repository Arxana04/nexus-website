import { useLayoutEffect } from 'react'
import { Hero } from './sections/Hero'
import { About } from './sections/About'
import { Events } from './sections/Events'
import { Members } from './sections/Members'
import { Contact } from './sections/Contact'

export function App() {
  useLayoutEffect(() => {
    // Cross-page fragment links can arrive before React has mounted the target.
    const target = document.getElementById(location.hash.slice(1))
    if (!target?.matches('section')) return
    target.scrollIntoView({ behavior: 'instant' })
    target.focus({ preventScroll: true })
  }, [])

  return <><Hero /><About /><Events /><Members /><Contact /></>
}
