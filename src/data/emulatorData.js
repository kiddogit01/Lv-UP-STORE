// Mock collection `emulator` — champs repris de EmulatorRecord
//   emulatorAndroid / emulatorWindows / emulatorIos / emulatorMacos /
//   emulatorLinux / emulatorChromeos / file1 / file2
const BASE = {
  emulatorAndroid: 'https://www.ppsspp.org/download/',
  emulatorWindows: 'https://www.ppsspp.org/download/',
  emulatorIos: '',
  emulatorMacos: 'https://www.ppsspp.org/download/',
  emulatorLinux: 'https://www.ppsspp.org/download/',
  emulatorChromeos: '',
  file1: 'https://example.com/firmware.zip',
  file2: 'https://example.com/prodkeys.zip',
}

const EMUS = {
  PSP: { ...BASE, emulatorIos: 'https://apps.apple.com/' },
  PS2: { ...BASE, emulatorWindows: 'https://pcsx2.net/downloads/', emulatorAndroid: 'https://aethersx2.com/', emulatorMacos: 'https://pcsx2.net/downloads/', emulatorLinux: 'https://pcsx2.net/downloads/' },
  PSVita: { ...BASE, emulatorWindows: 'https://vita3k.org/', emulatorMacos: 'https://vita3k.org/', emulatorLinux: 'https://vita3k.org/', emulatorAndroid: '' },
  PS3: { ...BASE, emulatorWindows: 'https://rpcs3.net/download', emulatorLinux: 'https://rpcs3.net/download', emulatorMacos: 'https://rpcs3.net/download', emulatorAndroid: '' },
  NWii: { ...BASE, emulatorWindows: 'https://dolphin-emu.org/download/', emulatorAndroid: 'https://dolphin-emu.org/download/', emulatorMacos: 'https://dolphin-emu.org/download/', emulatorLinux: 'https://dolphin-emu.org/download/' },
  NWiiU: { ...BASE, emulatorWindows: 'https://cemu.info/', emulatorLinux: 'https://cemu.info/', emulatorAndroid: '' },
  NS: { ...BASE, emulatorWindows: 'https://ryujinx.app/', emulatorAndroid: 'https://github.com/yuzu-emu', emulatorLinux: 'https://ryujinx.app/', emulatorMacos: 'https://ryujinx.app/' },
  PC: { emulatorAndroid: '', emulatorWindows: '', emulatorIos: '', emulatorMacos: '', emulatorLinux: '', emulatorChromeos: '', file1: '', file2: '' },
  CG: { ...BASE },
}

export const getEmulator = (collection) => EMUS[collection] || EMUS.PSP
