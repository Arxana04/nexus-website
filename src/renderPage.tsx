import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/space-grotesk/wght.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import './styles/site.css'
import type { ReactNode } from 'react'
import { Atmosphere } from './components/Atmosphere'
import { Footer, Navigation } from './components/Layout'

export function renderPage(content: ReactNode, page: 'home' | 'committees') {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Atmosphere />
      <Navigation directory={page === 'committees'} />
      <main id="main-content" tabIndex={-1}>{content}</main>
      <Footer />
    </StrictMode>,
  )
}
