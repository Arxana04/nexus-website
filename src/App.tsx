import { Atmosphere } from './components/Atmosphere'
import { Footer, Navigation } from './components/Layout'
import { Hero } from './sections/Hero'
import { About } from './sections/About'
import { Events } from './sections/Events'
import { Members } from './sections/Members'
import { Contact } from './sections/Contact'

export function App() {
  return (
    <>
      <Atmosphere />
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        <Hero /><About /><Events /><Members /><Contact />
      </main>
      <Footer />
    </>
  )
}
