// ─────────────────────────────────────────────────────────────
//  SalonModel — traduction 1:1 de salon_model.dart (confirmé)
// ─────────────────────────────────────────────────────────────
//  Dart (FlutterFlow)                 →  React
//  DocumentReference? expandedSalonRef →  expandedSalonRef (useState, null = tout replié)
//  late HeaderModel headerModel;       →  <Header /> (composant, auto-cleanup)
//  initState: unban salon si expiré    →  useEffect (userData.unbanSalonIfExpired)
//  dispose(): headerModel.dispose()    →  cleanup automatique React
// ─────────────────────────────────────────────────────────────
import { useState } from 'react'

export function useSalonModel() {
  // _model.expandedSalonRef = null;  (tap sur le fond → replie tout)
  const [expandedSalonRef, setExpandedSalonRef] = useState(null)
  return { expandedSalonRef, setExpandedSalonRef }
}
