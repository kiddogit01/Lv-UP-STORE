// Utilisateur simulé — remplace par currentUserDocument (Firebase Auth / Supabase)
// Champs utilisés par la page Salon :
//   subcriptionLevel        → contrôle d'accès aux salons
//   banSalonUntil / banSalonReason / isBannedSalon
//   (initState : si ban expiré + raison non vide → reset isBannedSalon + delete des champs)
export const currentUser = {
  uid: 'demo-user',
  email: 'demo@gamelvup.com',
  emailVerified: true,
  displayName: 'Demo',
  subcriptionLevel: 0,       // 0 = Noob (change en 2,3,4,5 pour tester)
  subscriptionRole: 'Noob',  // rôle associé au niveau initial 0 dans FlutterFlow
  subcriptionEndDat: null,
  adsSubscriptionEnDate: null,
  subscriptionAds: false,
  isEligibleForGlobalRank: true,
  isVerified: false,
  photoUrl: '/assets/images/profile_default.jpg',
  dailyDownloadCount: 0,          // reset chaque jour à la 1re action de téléchargement
  lastDownloadDate: null,
  isBannedSalon: false,
  banSalonUntil: null,
  banSalonReason: '',
}

export const getCurrentTimestamp = () => new Date()

// Logique du onPageLoad (SchedulerBinding.addPostFrameCallback) de salon_widget.dart
export function unbanSalonIfExpired(user) {
  const until = user?.banSalonUntil
  const reason = user?.banSalonReason ?? ''
  if (until != null && new Date(until) <= getCurrentTimestamp() && reason !== '') {
    // currentUserReference!.update({ isBannedSalon: false, ban_salon_until: delete, ban_salon_reason: delete })
    return { isBannedSalon: false, banSalonUntil: null, banSalonReason: '' }
  }
  return null
}
