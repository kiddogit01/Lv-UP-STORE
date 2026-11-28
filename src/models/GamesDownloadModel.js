// ─────────────────────────────────────────────────────────────
//  GamesDownloadModel — copie exacte de games_download_model.dart
//  10 drapeaux nullables, un par bouton (sortie d'action
//  [Custom Action - showUnityInterstitial]).
//  initState / dispose sont vides côté Dart → rien à porter.
// ─────────────────────────────────────────────────────────────
import { useState } from 'react'

// ⚠️ MOCK de actions.showUnityInterstitial(subcriptionLevel)
//    → à remplacer par l'appel Monetag (web) dans ce seul fichier.
export async function showUnityInterstitial(_subcriptionLevel) {
  return true
}

export function useGamesDownloadModel() {
  // Stores action output result for [Custom Action - showUnityInterstitial] action in Android widget.
  const [interstitialShownAndroid, setInterstitialShownAndroid] = useState(null)
  // … in Windows widget.
  const [interstitialShownWindows, setInterstitialShownWindows] = useState(null)
  // … in iOS widget.
  const [interstitialShownIOS, setInterstitialShownIOS] = useState(null)
  // … in MacOS widget.
  const [interstitialShownMacOs, setInterstitialShownMacOs] = useState(null)
  // … in Linux widget.
  const [interstitialShownLinux, setInterstitialShownLinux] = useState(null)
  // … in ChromeOS widget.
  const [interstitialShownChromeOs, setInterstitialShownChromeOs] = useState(null)
  // … in Button1 widget.
  const [interstitialShownFile1, setInterstitialShownFile1] = useState(null)
  // … in Button2 widget.
  const [interstitialShownFile2, setInterstitialShownFile2] = useState(null)
  // … in Button3 widget.
  const [interstitialShownFile3, setInterstitialShownFile3] = useState(null)
  // … in Button widget.
  const [interstitialShownGame, setInterstitialShownGame] = useState(null)

  return {
    interstitialShownAndroid, setInterstitialShownAndroid,
    interstitialShownWindows, setInterstitialShownWindows,
    interstitialShownIOS, setInterstitialShownIOS,
    interstitialShownMacOs, setInterstitialShownMacOs,
    interstitialShownLinux, setInterstitialShownLinux,
    interstitialShownChromeOs, setInterstitialShownChromeOs,
    interstitialShownFile1, setInterstitialShownFile1,
    interstitialShownFile2, setInterstitialShownFile2,
    interstitialShownFile3, setInterstitialShownFile3,
    interstitialShownGame, setInterstitialShownGame,
  }
}

/** Limite quotidienne de téléchargement selon le niveau */
export function dailyLimitFor(level) {
  if (level === 0) return 3
  if (level === 1) return 6
  if (level === 2) return 12
  return 9999
}

/** yMd(lastDownloadDate) != yMd(now) */
export function isNewDay(lastDownloadDate) {
  if (!lastDownloadDate) return true
  const key = (d) => new Date(d).toISOString().slice(0, 10)
  return key(lastDownloadDate) !== key(Date.now())
}
