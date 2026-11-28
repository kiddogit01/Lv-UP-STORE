// ─────────────────────────────────────────────────────────────
//  ProfileModel — traduction 1:1 de profile_model.dart (confirmé)
// ─────────────────────────────────────────────────────────────
//  Dart (FlutterFlow)                  →  React
//  late HeaderModel headerModel;       →  <Header /> (composant séparé, auto-cleanup)
//  initState() { headerModel = ... }   →  rendu déclaratif
//  dispose() { headerModel.dispose(); } →  nettoyage automatique React
//
//  ⚠️ Le modèle ne contient AUCUN état local.
//     `var hasTextTriggered = false;` appartient au _ProfileWidgetState
//     (animation du texte ID) → implémenté dans ProfilePage.jsx, pas ici.
// ─────────────────────────────────────────────────────────────

// ─── Animations calculées à partir de currentUserDocument (code Dart) ───

// 1. Couleur de base du shimmer du nom (1000ms, angle 0.524)
export function shimmerColor(level, role, colors) {
  if (level === 3 && role === 'Maître') return '#FFBB00'
  if (level === 4 && role === 'Idole') return colors.primary
  if (level === 5 && role === 'Admis') return colors.tertiary
  return colors.primaryText
}

// 2. Pastille "statut" — couleur du point selon le niveau
export function statusDotColor(level, colors) {
  switch (level) {
    case 1: return '#16A34A'
    case 2: return '#9000FF'
    case 3: return '#FFBB00'
    case 4: return '#0090FF'
    case 5: return colors.tertiary
    default: return '#DC2626'   // niveau 0 = Noob
  }
}
//  … et la couleur de son halo (BoxShadow blur 4, spread 0.5)
export function statusShadowColor(level) {
  switch (level) {
    case 1: return '#16A34A'
    case 2: return '#9B1AFE'
    case 3: return '#FEC72F'
    case 4: return '#1B9BFD'
    case 5: return '#F9A17B'
    default: return '#F55C5C'
  }
}

// 3. Pastille "pubs"
const adsOn = (user) =>
  user.subscriptionAds === true || user.subcriptionLevel === 3 || user.subcriptionLevel === 5
export const adsDotColor = (user) => (adsOn(user) ? '#FFBB00' : '#DC2626')
export const adsShadowColor = (user) => (adsOn(user) ? '#FFBB00' : '#F55C5C')
// texte : subscriptionAds == true || level == 4 → 'Disable' sinon 'Active'
export const adsLabel = (user) =>
  (user.subscriptionAds === true || user.subcriptionLevel === 4) ? 'Disable' : 'Active'
