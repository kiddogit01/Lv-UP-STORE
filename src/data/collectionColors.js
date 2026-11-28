// Couleurs par collection — reprises EXACTEMENT du Dart (GamesDetailWidget)
// Deux palettes distinctes : AppBar/dégradé  vs  bouton "Télécharger"

const APP_BAR = {
  PSP: '#00BFFF',
  PS2: '#1E22AA',
  PSVita: '#B800FF',
  NWii: '#E0E0E0',
  NWiiU: '#0082D1',
  NS: '#E60012',
  PS3: '#555555',
  PC: '#00FF41',
  CG: '#00F0FF',
}
const BUTTON = {
  PSP: '#00BFFF',
  PS2: '#1E22AA',
  PSVita: '#B800FF',
  NWii: '#E0E0E0',
  NWiiU: '#0082D1',
  NS: '#16A34A',   // ⚠️ le bouton NS est vert, pas rouge
  PS3: '#555555',
  PC: '#F9CF58',   // ⚠️ le bouton PC est jaune
  CG: '#00F0FF',
}

export const appBarColor = (collection) => APP_BAR[collection] || '#E60012'   // else → rouge
export const downloadButtonColor = (collection) => BUTTON[collection] || '#16A34A'

// Libellé affiché (le Dart renvoie '' pour PS2 — bug reproduit)
export const collectionLabel = (c) => {
  if (c === 'PSP') return 'PSP'
  if (c === 'PS2') return ''
  if (c === 'PSVita') return 'PSvita'
  if (c === 'NWii') return 'Nitendo Wii'
  if (c === 'NWiiU') return 'Nitendo Wii U'
  if (c === 'PS3') return 'PS3'
  if (c === 'NS') return 'Nitendo Switch'
  if (c === 'PC') return 'PC'
  return ''
}
