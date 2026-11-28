import { Component } from 'react'

// ─────────────────────────────────────────────────────────────
//  Filet de sécurité : plus jamais d'écran noir muet.
//  Toute erreur (render, module, promesse) s'affiche à l'écran
//  en clair, prête à être copiée/capturée.
// ─────────────────────────────────────────────────────────────
const box = {
  position: 'fixed', inset: 0, zIndex: 999999, padding: 16, overflow: 'auto',
  background: '#0B0B12', color: '#FFD9D9',
  font: "13px/1.5 'JetBrains Mono', ui-monospace, monospace",
}
const title = { color: '#FF5964', fontWeight: 800, fontSize: 15, marginBottom: 8 }

export function showFatalError(label, err) {
  const text = (err && (err.stack || err.message)) || String(err)
  let el = document.getElementById('fatal-error')
  if (!el) {
    el = document.createElement('div')
    el.id = 'fatal-error'
    Object.assign(el.style, box)
    document.body.appendChild(el)
  }
  el.innerHTML = `<div style="color:#FF5964;font-weight:800;font-size:15px;margin-bottom:8px">⚠ ${label}</div>
    <pre style="white-space:pre-wrap;margin:0">${text.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</pre>`
}

// Erreurs hors React (import de module, promesse, script)
window.addEventListener('error', (e) => {
  if (e?.error) showFatalError('Erreur JavaScript', e.error)
  else if (e?.message) showFatalError('Erreur JavaScript', e.message)
})
window.addEventListener('unhandledrejection', (e) => showFatalError('Promesse rejetée', e.reason))

export default class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary:', error, info)
  }
  render() {
    if (this.state.error) {
      const e = this.state.error
      return (
        <div style={box}>
          <div style={title}>⚠ Erreur de rendu React</div>
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{e.stack || e.message || String(e)}</pre>
        </div>
      )
    }
    return this.props.children
  }
}
