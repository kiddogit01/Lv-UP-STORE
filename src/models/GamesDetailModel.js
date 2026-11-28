// ─────────────────────────────────────────────────────────────
//  GamesDetailModel — traduction 1:1 de games_detail_model.dart (confirmé)
// ─────────────────────────────────────────────────────────────
//  Dart (FlutterFlow)                          →  React
//  bool? showRewarded;                         →  showRewarded (useState(null))
//    // sortie de [Custom Action - showUnityRewarded] sur ButtonTelecharger
//  initState(BuildContext) {}                  →  vide
//  dispose() {}                                →  vide
//
//  Aucun autre état : gameRef est un paramètre de route (widget.gameRef),
//  passé en prop à GamesDetailPage.
// ─────────────────────────────────────────────────────────────
import { useState } from 'react'

// ⚠️ MOCK de actions.showUnityRewarded()
//    true  = pub vue en entier → accès au téléchargement
//    false = bloqueur / pub fermée (le refus n'est plus bloquant pour l'instant)
//    → à remplacer par la vraie pub récompensée (Monetag) plus tard.
export async function showUnityRewarded() {
  return true
}

export function useGamesDetailModel() {
  // bool? showRewarded;
  const [showRewarded, setShowRewarded] = useState(null)

  /**
   * Reproduit :
   *   _model.showRewarded = await actions.showUnityRewarded();
   *   if (_model.showRewarded!) { … } else { … }
   */
  const requestRewardedAd = async () => {
    const result = await showUnityRewarded()
    setShowRewarded(result)
    return result
  }

  return { showRewarded, requestRewardedAd }
}
