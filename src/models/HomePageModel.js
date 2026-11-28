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

// ── Logique initState de HomePageWidget (déjà dans le 1er code envoyé) ──
// 1. authManager.refreshUser()
// 2. if (!currentUserEmailVerified) → signOut() → goNamed(Welcome)
// 3. actions.initOneSignal()
// 4. actions.initUnityAds()
// 5. actions.startSalonMessageNotifications(context)
// 6. Si abonnement expiré (level !=5/role != 'Admis' ET level<4/role!='Idole'
//    ET adsSubscriptionEnDate <= now ET subcriptionEndDat <= now)
//    → update Firestore: role 'Noob', level 0, subscriptionAds false,
//      isEligibleForGlobalRank true
// → En React : à brancher sur Firebase Auth / Firestore / OneSignal / Unity Ads
//   quand on passera en prod (voir src/logic/homeInit.js)
