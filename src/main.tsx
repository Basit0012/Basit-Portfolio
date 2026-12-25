import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/host-grotesk/wght.css'
import '@fontsource/anton/latin-400.css'
import '@fontsource/commit-mono/latin-700.css'
import 'lenis/dist/lenis.css'
import './styles/index.css'
import { App } from './App'
import { animateFavicon } from './favicon'
import { returnToPlace } from './lib/route'

const root = document.getElementById('root')!
const page = (
  <StrictMode>
    <App />
  </StrictMode>
)
returnToPlace()
// The built page arrives with its HTML already written (scripts/prerender.mjs), so React only has to take it over
if (root.firstElementChild) hydrateRoot(root, page)
else createRoot(root).render(page)

animateFavicon()
