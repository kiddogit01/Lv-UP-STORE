import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import ErrorBoundary from './ErrorBoundary.jsx'

// ── Préchargement des assets : aucune image ne « pop » au changement de page ──
const PRELOAD = [
  '/assets/images/gta_5.jpg', '/assets/images/fifa_23.jpg', '/assets/images/naruto_storm_connections.jpg',
  '/assets/images/PSP.png', '/assets/images/PS2.png', '/assets/images/PSVITA.png', '/assets/images/PS3.png',
  '/assets/images/Nitendo_Wii.png', '/assets/images/Nitendo_Wii_U.png', '/assets/images/Nitendo_Switch.png',
  '/assets/images/PC.png', '/assets/images/Cloud_Gaming.png', '/assets/images/profile_default.jpg',
  '/assets/images/Lv-UP_STORE.png',
  '/assets/images/salon_1.jpg', '/assets/images/salon_2.jpg', '/assets/images/salon_3.jpg',
]
PRELOAD.forEach((src) => { const img = new Image(); img.decoding = 'async'; img.src = src })
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
)
