// Badges fournis par l'utilisateur : logos de niveau et avatars par défaut.
export const PROFILE_BADGES = {
  0: 'https://www.gamelvup.com/assets/badges/badge-noob.webp',
  1: 'https://www.gamelvup.com/assets/badges/badge-pro.webp',
  2: 'https://www.gamelvup.com/assets/badges/badge-elite.webp',
  3: 'https://www.gamelvup.com/assets/badges/badge-maitre.webp',
  4: 'https://www.gamelvup.com/assets/badges/badge-idole.webp',
  5: 'https://www.gamelvup.com/assets/badges/badge-admis.webp',
}

const LEGACY_DEFAULT_AVATAR = '/assets/images/profile_default.jpg'

/** Garde l'avatar personnalisé ; remplace seulement l'avatar générique par le badge du niveau. */
export function profilePhotoFor(user) {
  const photo = user?.photoUrl
  const isGeneric = typeof photo !== 'string' || photo === LEGACY_DEFAULT_AVATAR || photo.endsWith('/profile_default.jpg')
  if (!isGeneric) return photo
  return PROFILE_BADGES[user?.subcriptionLevel ?? 0] || PROFILE_BADGES[0]
}
