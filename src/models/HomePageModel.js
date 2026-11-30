// ─────────────────────────────────────────────────────────────
//  HomePageModel — traduction 1:1 de home_page_model.dart
//  Dart (FlutterFlow)              →  React (optimisé)
// ─────────────────────────────────────────────────────────────
import { useRef, useState } from 'react'

export function useHomePageModel() {
  // PageController? pageViewController;
  const pageViewController = useRef(null)

  // int get pageViewCurrentIndex => pageViewController!.page!.round()
  const [pageViewCurrentIndex, setPageViewCurrentIndex] = useState(0)

  // bool? niveau3;  // résultat de [RevenueCat - Show Paywall]
  const [niveau3, setNiveau3] = useState(null)

  // late HeaderModel headerModel;  → composant séparé (Header.jsx)
  // headerModel.dispose()          → React cleanup automatique (useEffect return)

  return {
    pageViewController,
    pageViewCurrentIndex, setPageViewCurrentIndex,
    niveau3, setNiveau3,
  }
}

// Replique locale de la condition HomePageWidget d'expiration d'abonnement.
// Le reset effectif se fait seulement si les deux dates source sont présentes et échues.
export function normalizeExpiredSubscription(user, now = new Date()) {
  const level = user?.subcriptionLevel ?? 0
  const role = user?.subscriptionRole ?? ''
  const nowMs = new Date(now).getTime()
  const adsEndMs = user?.adsSubscriptionEnDate == null ? NaN : new Date(user.adsSubscriptionEnDate).getTime()
  const planEndMs = user?.subcriptionEndDat == null ? NaN : new Date(user.subcriptionEndDat).getTime()

  const expired = level !== 5
    && role !== 'Admis'
    && level < 4
    && role !== 'Idole'
    && Number.isFinite(adsEndMs)
    && Number.isFinite(planEndMs)
    && adsEndMs <= nowMs
    && planEndMs <= nowMs

  if (!expired) return false
  Object.assign(user, {
    subscriptionRole: 'Noob',
    subcriptionLevel: 0,
    subscriptionAds: false,
    isEligibleForGlobalRank: true,
  })
  return true
}
