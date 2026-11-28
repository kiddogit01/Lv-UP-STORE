// ─────────────────────────────────────────────────────────────
//  Pré-chauffage de la détection Device Info.
//
//  La détection complète coûte quelques dizaines de ms (Client
//  Hints + WebGL + écran). On la lance une seule fois, pendant un
//  temps mort de l'application, pour que la page « Mon smartphone »
//  s'ouvre instantanément (le cache 20 min est déjà rempli).
// ─────────────────────────────────────────────────────────────
import { detectDevice, detectSlowFields, readDeviceCache, writeDeviceCache } from './deviceDetection.js'

let started = false

export function prewarmDeviceInfo() {
  if (started || typeof window === 'undefined') return
  started = true

  const run = async () => {
    try {
      if (!readDeviceCache()) {
        const fast = await detectDevice()
        if (fast) writeDeviceCache(fast)
      }
      // les mesures lentes (Hz, batterie, stockage) remplissent le cache
      const base = readDeviceCache()
      if (base && !base.deviceScreenRefreshRate) {
        const patch = await detectSlowFields(base)
        if (patch && base) {
          writeDeviceCache({ ...base, ...patch, meta: { ...base.meta, ...(patch.meta || {}) } })
        }
      }
    } catch { /* la détection ne doit jamais gêner l'app */ }
  }

  // requestIdleCallback quand c'est dispo, sinon après le 1er écran
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => run(), { timeout: 2500 })
  } else {
    setTimeout(run, 1200)
  }
}
