import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'

const root = document.getElementById('root')!
const page = (
  <StrictMode>
    <App />
  </StrictMode>
)
// The built page arrives with its HTML already written (scripts/prerender.mjs), so React only has to take it over
if (root.firstElementChild) hydrateRoot(root, page)
else createRoot(root).render(page)
