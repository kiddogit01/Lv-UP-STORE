// ─────────────────────────────────────────────────────────────
//  Visuels des collections (PNG transparents fournis par le client)
//  Fichier séparé + suffixe de version pour forcer le rechargement
//  des images en cas de cache navigateur agressif.
// ─────────────────────────────────────────────────────────────
const V = '?v=4'
export const collectionImages = {
  PSP:    `/assets/images/PSP.png${V}`,
  PS2:    `/assets/images/PS2.png${V}`,
  PSVita: `/assets/images/PSVITA.png${V}`,
  PS3:    `/assets/images/PS3.png${V}`,
  NWii:   `/assets/images/Nitendo_Wii.png${V}`,
  NWiiU:  `/assets/images/Nitendo_Wii_U.png${V}`,
  NS:     `/assets/images/Nitendo_Switch.png${V}`,
  PC:     `/assets/images/PC.png${V}`,
  CG:     `/assets/images/Cloud_Gaming.png${V}`,
}
