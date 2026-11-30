// ─────────────────────────────────────────────────────────────
//  Classement global — mock de la collection `users`
//
//  Dart :
//    queryUsersRecord(
//      queryBuilder: (u) => u
//        .where('isEligibleForGlobalRank', isEqualTo: true)
//        .orderBy('device_benchmark_score', descending: true)
//        .orderBy('last_benchmark_date', descending: true),
//      limit: 50)
//
//  et le classement par niveau :
//    where device_benchmark_eligible == true
//    where device_benchmark_version == 2   → v3 ici (benchmark amélioré)
//    where subcription_level == niveau courant
// ─────────────────────────────────────────────────────────────
import { currentUser } from './userData.js'
import { profilePhotoFor } from './profileBadges.js'

const MY_SCORE_KEY = 'lvup_my_score'
const MY_MODEL_KEY = 'lvup_my_model'
const hasWindow = typeof window !== 'undefined'

const DEFAULT_AVATAR = '/assets/images/profile_default.jpg'
const ago = (h) => new Date(Date.now() - h * 3600 * 1000)

const P = (displayName, role, level, isVerified, deviceModel, score, hoursAgo) => ({
  displayName,
  subscriptionRole: role,
  subcriptionLevel: level,
  isVerified,
  deviceModel,
  deviceBenchmarkScore: score,
  lastBenchmarkDate: ago(hoursAgo),
  photoUrl: profilePhotoFor({ photoUrl: DEFAULT_AVATAR, subcriptionLevel: level }),
  isEligibleForGlobalRank: true,
  deviceBenchmarkEligible: true,
  deviceBenchmarkVersion: 3,
})

export const mockRankUsers = [
  P('Kratos228', 'Admis', 5, true, 'Samsung Galaxy S24 Ultra', 986420, 2),
  P('Kiddo', 'Maître', 3, true, 'Samsung Galaxy S23 Ultra', 918750, 4),
  P('ShadowPs2', 'Idole', 4, true, 'Google Pixel 8 Pro', 884310, 5),
  P('Awa_Gamer', 'Maître', 3, false, 'Samsung Galaxy S23', 812940, 7),
  P('Ibrahim', 'Pro', 1, false, 'Infinix Note 30', 768520, 9),
  P('YaoTech', 'Idole', 4, false, 'Xiaomi Redmi Note 13', 741280, 11),
  P('NarutoLk', 'Admis', 5, true, 'OnePlus 9 Pro', 718900, 13),
  P('Fatou', 'Noob', 0, false, 'TECNO Spark 20', 692340, 15),
  P('ZackFair', 'Maître', 3, false, 'Google Pixel 7', 668210, 17),
  P('GTA_San', 'Pro', 1, false, 'Samsung Galaxy A54 5G', 641870, 19),
  P('PSP_King', 'Idole', 4, false, 'Samsung Galaxy S22', 612450, 21),
  P('Aya', 'Noob', 0, false, 'Infinix Hot 10', 587930, 23),
  P('EldenPro', 'Admis', 5, true, 'Samsung Galaxy S24', 561200, 25),
  P('Moussa', 'Pro', 1, false, 'Xiaomi Redmi Note 11', 534870, 27),
  P('Sirina', 'Maître', 3, false, 'OPPO Reno 8', 512340, 29),
  P('Kevin_Games', 'Admis', 5, true, 'Google Pixel 6a', 488900, 31),
  P('Mariam', 'Noob', 0, false, 'TECNO Spark 10', 451260, 33),
  P('Bakary', 'Pro', 1, false, 'Samsung Galaxy A53 5G', 428740, 35),
  P('Sasuke', 'Admis', 5, true, 'realme 11 Pro', 402310, 37),
  P('Ange', 'Noob', 0, false, 'Infinix Note 12', 386520, 39),
  P('Salif', 'Pro', 1, false, 'Samsung Galaxy A14', 351870, 41),
  P('Nadia', 'Maître', 3, false, 'Xiaomi Redmi Note 10', 328450, 43),
  P('Toure', 'Noob', 0, false, 'TECNO Camon 20', 296130, 45),
  P('Aya_K', 'Noob', 0, false, 'itel A-series', 264870, 47),
  P('Ismael', 'Pro', 1, false, 'Samsung Galaxy A04s', 231540, 49),
  P('Dosso', 'Noob', 0, false, 'Infinix Smart 6', 198760, 51),
]

// ── Score local (remplace device_benchmark_score de Firestore) ──
export function getMyBenchmarkScore() {
  if (!hasWindow) return null
  const n = Number(window.localStorage.getItem(MY_SCORE_KEY))
  return Number.isFinite(n) && n > 0 ? n : null
}

export function getMyDeviceModel() {
  if (!hasWindow) return null
  return window.localStorage.getItem(MY_MODEL_KEY) || null
}

export function setMyBenchmarkScore(score, model) {
  if (!hasWindow) return
  if (score > 0) window.localStorage.setItem(MY_SCORE_KEY, String(Math.round(score)))
  if (model) window.localStorage.setItem(MY_MODEL_KEY, model)
}

// ── Le joueur courant, tel que le StreamBuilder le verrait ─────
export function currentRankUser() {
  const score = getMyBenchmarkScore()
  return {
    uid: currentUser.uid,
    displayName: currentUser.displayName,
    subscriptionRole: currentUser.subscriptionRole,
    subcriptionLevel: currentUser.subcriptionLevel ?? 0,
    isVerified: currentUser.isVerified,
    photoUrl: profilePhotoFor(currentUser),
    deviceModel: getMyDeviceModel(),
    deviceBenchmarkScore: score || 0,
    lastBenchmarkDate: new Date(),
    isEligibleForGlobalRank: !!score,
    deviceBenchmarkEligible: !!score,
    deviceBenchmarkVersion: 3,
  }
}

const sortRank = (a, b) =>
  b.deviceBenchmarkScore - a.deviceBenchmarkScore
  || new Date(b.lastBenchmarkDate).getTime() - new Date(a.lastBenchmarkDate).getTime()

/** Classement global (top 50, joueur courant inclus s'il a un score) */
export function queryGlobalRank(limit = 50) {
  const me = currentRankUser()
  const list = me.isEligibleForGlobalRank
    ? [...mockRankUsers.filter((u) => u.isEligibleForGlobalRank), me]
    : mockRankUsers.filter((u) => u.isEligibleForGlobalRank)
  return [...list].sort(sortRank).slice(0, limit)
}

/** Classement de mon niveau (tous les niveaux 0…5 sont éligibles) */
export function queryLevelRank(level, limit = 50) {
  const me = currentRankUser()
  const list = [...mockRankUsers, me]
    .filter((u) => u.deviceBenchmarkEligible && u.subcriptionLevel === (level ?? 0))
  return list.sort(sortRank).slice(0, limit)
}

export const isMe = (u) => u.uid === currentUser.uid
