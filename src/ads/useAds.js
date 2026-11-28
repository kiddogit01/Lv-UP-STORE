// ─────────────────────────────────────────────────────────────
//  useAds — point d'entrée unique des publicités dans l'app.
//  • charge Monetag au démarrage (si abonné non premium)
//  • expose maybeShowInterstitial() avec anti-spam (cooldown)
//  Équivalent de initUnityAds() dans la version Flutter.
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useCallback } from 'react'
import { loadMonetag, showInterstitial, adsAllowedFor } from '../ads/monetag.js'
import { currentUser } from '../data/userData.js'

const COOLDOWN_MS = 60_000 // 1 pub max par minute

export function useAds() {
  const lastShown = useRef(0)

  useEffect(() => {
    if (adsAllowedFor(currentUser)) loadMonetag()   // actions.initUnityAds()
  }, [])

  const maybeShowInterstitial = useCallback(() => {
    if (!adsAllowedFor(currentUser)) return false   // premium → aucune pub
    const now = Date.now()
    if (now - lastShown.current < COOLDOWN_MS) return false
    const shown = showInterstitial()
    if (shown) lastShown.current = now
    return shown
  }, [])

  return { maybeShowInterstitial }
}
