// Mock Firestore `salons` — champs repris de SalonsRecord :
// photo, description, name, level_acces, reference
export const mockSalons = [
  {
    reference: 'salons/general',
    name: 'Général',
    description: 'Le salon principal de Lv-UP. Discute de tout et de rien, présente-toi et rencontre la communauté des gamers.',
    photo: '/assets/images/salon_1.jpg',
    levelAcces: 0,
  },
  {
    reference: 'salons/retrogaming',
    name: 'Rétro Gaming',
    description: 'PSP, PS2, PS3, Wii… Les classiques ont leur salon dédié. Partage tes souvenirs et tes meilleures trouvailles.',
    photo: '/assets/images/salon_2.jpg',
    levelAcces: 1,
  },
  {
    reference: 'salons/astuces',
    name: 'Astuces & Tips',
    description: 'Tutos, codes, réglages et astuces pour tirer le meilleur de tes consoles. Réservé aux membres montés en niveau.',
    photo: '/assets/images/salon_3.jpg',
    levelAcces: 2,
  },
  {
    reference: 'salons/elite',
    name: 'Élite',
    description: 'Salon privé des Maîtres et Admis. Événements, avant-premières et discussions exclusives de la team Lv-UP.',
    photo: '/assets/images/salon_1.jpg',
    levelAcces: 3,
  },
]

// querySalonsRecord() — ici sans filtre, tri par level d'accès croissant
export function querySalons() {
  return mockSalons
}
