import { t } from '../i18n.js'
import { profilePhotoFor } from './profileBadges.js'

// Mock collection `game_commente` + fonction formatTimeAgo (custom function Flutter)
export const mockComments = [
  { id: 'c1', gameRef: 'games/gta5', commentText: 'Le meilleur GTA de tous les temps, les graphismes sont fous sur PC !', createdTime: Date.now() - 1000 * 60 * 12, commentUser: { displayName: 'Kevin_Games', photoUrl: profilePhotoFor({ photoUrl: '/assets/images/profile_default.jpg', subcriptionLevel: 5 }), subcriptionLevel: 5, subscriptionRole: 'Admis', isVerified: true } },
  { id: 'c2', gameRef: 'games/gta5', commentText: 'Ça tourne bien même sur une config moyenne, je recommande.', createdTime: Date.now() - 1000 * 60 * 60 * 3, commentUser: { displayName: 'Awa', photoUrl: profilePhotoFor({ photoUrl: '/assets/images/profile_default.jpg', subcriptionLevel: 3 }), subcriptionLevel: 3, subscriptionRole: 'Maître', isVerified: false } },
  { id: 'c3', gameRef: 'games/gta5', commentText: 'Installation simple, merci Lv-UP STORE 🔥', createdTime: Date.now() - 1000 * 60 * 60 * 26, commentUser: { displayName: 'Ibrahim', photoUrl: profilePhotoFor({ photoUrl: '/assets/images/profile_default.jpg', subcriptionLevel: 1 }), subcriptionLevel: 1, subscriptionRole: 'Pro', isVerified: false } },
  { id: 'c4', gameRef: 'games/fifa23', commentText: 'Le gameplay Switch est correct, le mode carrière est top.', createdTime: Date.now() - 1000 * 60 * 45, commentUser: { displayName: 'Yao', photoUrl: profilePhotoFor({ photoUrl: '/assets/images/profile_default.jpg', subcriptionLevel: 4 }), subcriptionLevel: 4, subscriptionRole: 'Idole', isVerified: true } },
  { id: 'c5', gameRef: 'games/fifa23', commentText: 'Bon jeu mais les menus sont lents.', createdTime: Date.now() - 1000 * 60 * 60 * 8, commentUser: { displayName: 'Fatou', photoUrl: profilePhotoFor({ photoUrl: '/assets/images/profile_default.jpg', subcriptionLevel: 0 }), subcriptionLevel: 0, subscriptionRole: 'Noob', isVerified: false } },
  { id: 'c6', gameRef: 'games/naruto', commentText: 'Plus de 130 personnages, un régal pour les fans de Naruto.', createdTime: Date.now() - 1000 * 60 * 90, commentUser: { displayName: 'Sasuke', photoUrl: profilePhotoFor({ photoUrl: '/assets/images/profile_default.jpg', subcriptionLevel: 5 }), subcriptionLevel: 5, subscriptionRole: 'Admis', isVerified: true } },
]

export const commentsForGame = (gameRef) => mockComments.filter((c) => c.gameRef === gameRef)

// functions.formatTimeAgo(...) — équivalent
export function formatTimeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return t("à l'instant")
  if (m < 60) return t('il y a {n} min', { n: m })
  const h = Math.floor(m / 60)
  if (h < 24) return t('il y a {n} h', { n: h })
  const d = Math.floor(h / 24)
  if (d < 7) return t('il y a {n} j', { n: d })
  const w = Math.floor(d / 7)
  if (w < 5) return t('il y a {n} sem', { n: w })
  const mo = Math.floor(d / 30)
  if (mo < 12) return t('il y a {n} mois', { n: mo })
  return t('il y a {n} an(s)', { n: Math.floor(d / 365) })
}

export const formatCompact = (n) => {
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace('.0', '') + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(n)
}
