// ─────────────────────────────────────────────────────────────
//  SettingModel — copie exacte de setting_model.dart
// ─────────────────────────────────────────────────────────────
//  // Stores action output result for [RevenueCat - Show Paywall]
//  // action in Button widget.
//  bool? niveau3;
//
//  initState / dispose : vides.
// ─────────────────────────────────────────────────────────────
import { useState } from 'react'

// ⚠️ MOCK de revenue_cat_paywall.presentPaywall(offeringId: 'default3',
//    requiredEntitlementId: 'lv3') → true = achat validé.
//    À remplacer par le vrai paywall (RevenueCat) quand on branchera
//    les paiements.
export async function presentPaywall({ offeringId = 'default3', requiredEntitlementId = 'lv3' } = {}) {
  void offeringId
  void requiredEntitlementId
  return true
}

export function useSettingModel() {
  // Stores action output result for [RevenueCat - Show Paywall] action in Button widget.
  const [niveau3, setNiveau3] = useState(null)

  return { niveau3, setNiveau3 }
}
