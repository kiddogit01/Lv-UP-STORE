// Données de démonstration pour les écrans EmulatorListe / EmulatorDownload.
// En FlutterFlow, cette collection est chargée depuis Firestore (`emulator`).
// Les champs suivent EmulatorRecord ; remplaçable par la collection distante.
const BASE = {
  emulatorAndroid: 'https://www.ppsspp.org/download/',
  emulatorWindows: 'https://www.ppsspp.org/download/',
  emulatorIos: '',
  emulatorMacos: 'https://www.ppsspp.org/download/',
  emulatorLinux: 'https://www.ppsspp.org/download/',
  emulatorChromeos: '',
  file1: 'https://example.com/firmware.zip',
  file2: 'https://example.com/prodkeys.zip',
  file3: '',
  file4: '',
  videoBackground: '',
  organisation: 'GAME Lv-UP',
  organisationOfficialPage: 'https://www.gamelvup.com/',
  storageSpace: '',
  downloadCount: 0,
}

const EMUS = {
  PSP: { ...BASE, name: 'PSP', image: '/assets/images/PSP.jpg', emulatorIos: 'https://apps.apple.com/' },
  PS2: { ...BASE, name: 'PS2', image: '/assets/images/PS2.jpg', emulatorWindows: 'https://pcsx2.net/downloads/', emulatorAndroid: 'https://aethersx2.com/', emulatorMacos: 'https://pcsx2.net/downloads/', emulatorLinux: 'https://pcsx2.net/downloads/' },
  PSVita: { ...BASE, name: 'PS Vita', image: '/assets/images/PSVITA.jpg', emulatorWindows: 'https://vita3k.org/', emulatorMacos: 'https://vita3k.org/', emulatorLinux: 'https://vita3k.org/', emulatorAndroid: '' },
  PS3: { ...BASE, name: 'PS3', image: '/assets/images/PS3.jpg', emulatorWindows: 'https://rpcs3.net/download', emulatorLinux: 'https://rpcs3.net/download', emulatorMacos: 'https://rpcs3.net/download', emulatorAndroid: '' },
  NWii: { ...BASE, name: 'Nitendo Wii', image: '/assets/images/Nitendo_Wii.jpg', emulatorWindows: 'https://dolphin-emu.org/download/', emulatorAndroid: 'https://dolphin-emu.org/download/', emulatorMacos: 'https://dolphin-emu.org/download/', emulatorLinux: 'https://dolphin-emu.org/download/' },
  NWiiU: { ...BASE, name: 'Nitendo Wii U', image: '/assets/images/Nitendo_Wii_U.jpg', emulatorWindows: 'https://cemu.info/', emulatorLinux: 'https://cemu.info/', emulatorAndroid: '' },
  NS: { ...BASE, name: 'Nitendo Switch', image: '/assets/images/Nitendo_Switch.jpg', emulatorWindows: 'https://ryujinx.app/', emulatorAndroid: 'https://github.com/yuzu-emu', emulatorLinux: 'https://ryujinx.app/', emulatorMacos: 'https://ryujinx.app/' },
  PC: { ...BASE, name: 'PC', image: '/assets/images/PC.jpg', emulatorAndroid: '', emulatorWindows: '', emulatorIos: '', emulatorMacos: '', emulatorLinux: '', emulatorChromeos: '', file1: '', file2: '' },
  CG: { ...BASE, name: 'Cloud Gaming', image: '/assets/images/PC.jpg' },
}

export const emulatorRecords = Object.entries(EMUS).map(([id, record]) => ({
  ...record,
  id,
  type: id,
  reference: `emulator/${id}`,
}))

export const getEmulator = (collection) => EMUS[collection] || EMUS.PSP
