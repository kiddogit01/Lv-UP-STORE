// ═══════════════════════════════════════════════════════════════
//  Monetag — intégration publicitaire (web)
//  Remplace Unity Ads de la version Flutter.
//
//  ÉTAPES CÔTÉ MONETAG (dashboard monetag.com) :
//   1. "Add website" → tu ajoutes TON DOMAINE (pas un lien de fichier).
//      Il doit t'appartenir : ex. app.gamelvup.com ou lvup.gamelvup.com
//      ⚠️ Les sous-domaines gratuits type *.vercel.app sont généralement refusés.
//   2. Vérification du domaine : soit un <meta name="monetag"> (déjà prévu
//      dans index.html), soit un fichier, soit un enregistrement DNS.
//   3. "Create zone" → choisis le format :
//        • Vignette Banner / In-Page Push / Push
//        • Interstitial (OnClick SDK) ← le plus proche d'un "interstitial" d'app
//      Tu obtiens un ZONE ID (ex. 1234567).
//   4. Colle l'ID dans .env (voir .env.example) → VITE_MONETAG_ZONE
//
//  RÉUTILISER LE CODE DE TON SITE ?
//   Oui si le domaine est le même : une zone Monetag est liée à un domaine.
//   Si tu ajoutes un sous-domaine (app.gamelvup.com), crée une NOUVELLE zone
//   pour ce sous-domaine et copie juste son ZONE ID ici.
// ═══════════════════════════════════════════════════════════════

const ZONE = import.meta.env.VITE_MONETAG_ZONE || ''
// Certaines zones Monetag utilisent ce CDN ; d'autres un nom de domaine dédié.
const SCRIPT_SRC = import.meta.env.VITE_MONETAG_SRC || 'https://alwingulla.com/88/tag.min.js'

let status = 'idle' // idle | loading | ready | disabled | error
let loader = null

export const monetagStatus = () => status
export const isConfigured = () => Boolean(ZONE)

/** Injecte le script de la zone (une seule fois). */
export function loadMonetag() {
  if (!isConfigured()) { status = 'disabled'; return Promise.resolve(false) }
  if (loader) return loader

  status = 'loading'
  loader = new Promise((resolve) => {
    const s = document.createElement('script')
    s.src = SCRIPT_SRC
    s.async = true
    s.dataset.zone = ZONE
    s.dataset.cfasync = 'false'
    s.onload = () => { status = 'ready'; resolve(true) }
    s.onerror = () => { status = 'error'; resolve(false) }
    document.head.appendChild(s)
    // Monetag peut ne pas déclencher onload : on considère OK après 2,5 s
    setTimeout(() => { if (status === 'loading') status = 'ready'; resolve(status === 'ready') }, 2500)
  })
  return loader
}

/**
 * Interstitial / OnClick SDK.
 * Zone "SDK" Monetag expose une fonction globale show_<ZONE>.
 */
export function showInterstitial() {
  if (!isConfigured()) return false
  const fn = window[`show_${ZONE}`]
  if (typeof fn === 'function') {
    try { fn(); return true } catch { return false }
  }
  // Zone de type bannière/push : rien à déclencher manuellement
  return false
}

/** Le premium "Supprimer les pubs" désactive tout. */
export const adsAllowedFor = (user) =>
  !(user?.subscriptionAds === true || (user?.subcriptionLevel ?? 0) >= 3)
