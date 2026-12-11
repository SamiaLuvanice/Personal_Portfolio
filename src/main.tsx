import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

const root = document.getElementById('root')!
// /index.html é o mesmo arquivo pré-renderizado da raiz: trata como "/" para não divergir na hidratação.
const pathname = window.location.pathname === '/index.html' ? '/' : window.location.pathname

// Com HTML pré-renderizado no build (spec 0010), o React só assume o conteúdo existente.
// Sem ele (servidor de desenvolvimento e app-shell.html dos caminhos desconhecidos), renderiza do zero.
if (root.hasChildNodes()) {
  hydrateRoot(
    root,
    <StrictMode>
      <App pathname={pathname} hydrated />
    </StrictMode>,
  )
} else {
  createRoot(root).render(
    <StrictMode>
      <App pathname={pathname} />
    </StrictMode>,
  )
}

// Fontes depois do load: o texto aparece com a fonte do sistema e troca (font-display: swap).
// Se o chunk falhar (ex.: aba antiga após um deploy), fica a fonte do sistema, que é o fallback aceito.
const loadFonts = () => void import('./fonts').catch(() => {})
if (document.readyState === 'complete') loadFonts()
else window.addEventListener('load', loadFonts, { once: true })
