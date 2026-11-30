// ─────────────────────────────────────────────────────────────
//  Données mock de la collection `notifications`
//  Champs (NotificationsRecord) :
//    Category ('K' Kiddo · 'Lv' GAME Lv-UP · 'CE' Événements)
//    titre · contentText · contentImage · contentVideo · contentAudio
//    link · streaming · Created_ad
//  + 1 document `vote` (questions · options · votes · total_votes · voted_users)
// ─────────────────────────────────────────────────────────────

const MIN = 60 * 1000
const now = Date.now()
const ago = (min) => new Date(now - min * MIN)

export const kiddoNotifications = [
  {
    reference: 'notifications/kiddo-1',
    category: 'K',
    checkInCount: 1230,
    checkInUsers: [],
    contentText: 'Yo, Bienvenu sur Lv-UP STORE 🎮 Abonne-toi pour ne rien rater !',
    contentImage: '',
    contentVideo: '',
    contentAudio: '',
    link: 'https://www.youtube.com/@kiddo_gamplay',
    streaming: false,
    createdAd: ago(8),
  },
  {
    reference: 'notifications/kiddo-2',
    category: 'K',
    checkInCount: 1230,
    checkInUsers: [],
    contentText: 'La nouvelle vidéo est en ligne : les 5 meilleurs jeux PSP sur Android !',
    contentImage: '/assets/images/gta_5.jpg',
    contentVideo: '',
    contentAudio: '',
    link: 'https://www.youtube.com/@kiddo_gamplay',
    streaming: false,
    createdAd: ago(95),
  },
  {
    reference: 'notifications/kiddo-3',
    category: 'K',
    checkInCount: 1230,
    checkInUsers: [],
    contentText: '🔴 Je suis en LIVE maintenant, on teste les jeux PS2 !',
    contentImage: '',
    contentVideo: '',
    contentAudio: '',
    link: 'https://www.youtube.com/@kiddo_gamplay',
    streaming: true,
    createdAd: ago(14),
  },
]

export const lvupNotifications = [
  {
    reference: 'notifications/lvup-1',
    category: 'Lv',
    contentText: 'Bonsoir chers utilisateurs',
    contentImage: '',
    contentVideo: '',
    contentAudio: '',
    link: '',
    streaming: false,
    createdAd: ago(180),
  },
  {
    reference: 'notifications/lvup-2',
    category: 'Lv',
    contentText: 'Nouvelle collection PSP ajoutée : 12 jeux disponibles dès maintenant.',
    contentImage: '',
    contentVideo: '',
    contentAudio: '',
    link: 'https://lvupstore.gamelvup.com/allCollections',
    streaming: false,
    createdAd: ago(420),
  },
  {
    reference: 'notifications/lvup-3',
    category: 'Lv',
    contentText: 'Mise à jour de l’application : téléchargements plus rapides ⚡',
    contentImage: '',
    contentVideo: '',
    contentAudio: '',
    link: 'https://lvupstore.gamelvup.com/notifications',
    streaming: false,
    createdAd: ago(1400),
  },
]

export const ceNotifications = [
  {
    reference: 'notifications/ce-1',
    category: 'CE',
    titre: 'Tournoi FIFA 23',
    contentText: 'Ligue en ligne — inscriptions ouvertes jusqu’à dimanche.',
    contentImage: '/assets/images/fifa_23.jpg',
    link: 'https://lvupstore.gamelvup.com/allCollections',
    createdAd: ago(60),
  },
  {
    reference: 'notifications/ce-2',
    category: 'CE',
    titre: 'Naruto Storm : Coupe des Ninjas',
    contentText: 'Affrontements 1v1, le vainqueur gagne 1 mois Premium.',
    contentImage: '/assets/images/naruto_storm_connections.jpg',
    link: 'https://lvupstore.gamelvup.com/allCollections',
    createdAd: ago(300),
  },
]

export const voteRecord = {
  reference: 'vote/current',
  questions: 'Quel jeu pour le prochain live ?',
  options: ['GTA San Andreas', 'FIFA 23', 'Naruto Storm'],
  votes: [12, 7, 4],
  totalVotes: 23,
  votedUsers: [],           // rempli quand l'utilisateur vote
  createdAd: ago(30),
}

// ── Helpers ──────────────────────────────────────────────────
/** dateTimeFormat("Hm", …) → « 18:04 » */
export function formatHm(date) {
  const d = date instanceof Date ? date : new Date(date)
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** formatNumber(n, FormatType.compact) → 1.2K */
export function formatCompact(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace('.0', '') + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(n)
}

/** maybeHandleOverflow(maxChars: 25, replacement: '…') */
export const truncate = (str, max = 25) =>
  !str ? '' : str.length > max ? str.slice(0, max - 1) + '…' : str
