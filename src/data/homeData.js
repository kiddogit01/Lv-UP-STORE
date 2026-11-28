import { collectionImages } from './collectionImages.js'

// Données extraites 1:1 du code Flutter HomePage
export const heroSlides = [
  {
    id: 1,
    title: 'Grand Theft Auto V',
    subtitle: 'Action, Monde Ouvert',
    image: '/assets/images/gta_5.jpg',
    overlay: 'linear-gradient(to bottom, rgba(0,0,0,0.008) 0%, rgba(0,0,0,0.698) 100%)',
    radius: 25, innerRadius: 20,
  },
  {
    id: 2,
    title: 'FIFA 23 (Switch)',
    subtitle: 'Sport, Football',
    image: '/assets/images/fifa_23.jpg',
    overlay: 'linear-gradient(to bottom, rgba(0,144,255,0) 0%, rgba(0,0,0,0.902) 100%)',
    radius: 25, innerRadius: 20,
  },
  {
    id: 3,
    title: 'Naruto Storm Con..',
    subtitle: 'Combat, Anime',
    image: '/assets/images/naruto_storm_connections.jpg',
    overlay: 'linear-gradient(to bottom, rgba(0,144,255,0) 0%, rgba(0,0,0,0.902) 100%)',
    radius: 22, innerRadius: 17,
  },
]

export const collections = [
  { label: 'PSP',     param: 'PSP',   color: '#00BFFF', image: collectionImages.PSP },
  { label: 'PS2',     param: 'PS2',   color: '#1E22AA', image: collectionImages.PS2 },
  { label: 'PSVita',  param: 'PSVita',color: '#B800FF', image: collectionImages.PSVita },
  { label: 'PS3',     param: 'PS3',   color: '#555555', image: collectionImages.PS3 },
  { label: 'Wii',     param: 'NWii',  color: '#E0E0E0', image: collectionImages.NWii },
  { label: 'Wii U',   param: 'NWiiU', color: '#0082D1', image: collectionImages.NWiiU },
  { label: 'Switch',  param: 'NS',    color: '#E60012', image: collectionImages.NS },
  { label: 'PC',      param: 'PC',    color: '#00FF41', image: collectionImages.PC },
  { label: 'Autres',  param: null,    color: 'alternate', icon: 'dashboard' },
]

export const socials = [
  { label: 'TikTok',   url: 'https://www.tiktok.com/@gamelvup',                    gradient: ['#9E003C','#A9D1F7'], brand: '#9E003C', icon: 'tiktok' },
  { label: 'YouTube',  url: 'https://www.youtube.com/@gamelvup',                   gradient: ['#FB5C5C','#F00000'], brand: '#F00000', icon: 'youtube' },
  { label: 'Facebook', url: 'https://www.facebook.com/share/1DqTabFmmS/',          gradient: ['#44A3FE','#1877F2'], brand: '#1877F2', icon: 'facebook' },
  { label: 'WhatsApp', url: 'https://whatsapp.com/channel/0029VbDwIGTDp2Q1EuJ0131j', gradient: ['#8DFEE7','#04BB96'], brand: '#04BB96', icon: 'whatsapp' },
]

export const footerLinks = [
  { label: 'Accueil',   url: 'https://www.gamelvup.com/apps/lv-up-store', icon: 'home' },
  { label: 'Securite',  url: 'https://www.gamelvup.com/legal/privacy',    icon: 'privacy' },
  { label: 'Condition', url: 'https://www.gamelvup.com/legal/terms',      icon: 'gavel' },
]
