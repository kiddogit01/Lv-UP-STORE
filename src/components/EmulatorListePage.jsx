import { useState } from 'react'
import { motion } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { currentUser } from '../data/userData.js'
import { emulatorRecords } from '../data/emulatorData.js'
import { showUnityRewarded } from '../models/GamesDetailModel.js'
import { theme } from '../theme.js'

// EmulatorListeWidget (/emulatorListe) — FlutterFlow charge EmulatorRecord
// depuis Firestore et présente une Wrap d'images 85×85 + noms.
export default function EmulatorListePage({ onBack, onOpenEmulator, onShowSnack, records = emulatorRecords }) {
  const [busy, setBusy] = useState(false)

  const openEmulator = async (emulator) => {
    const { subcriptionLevel: level = 0, subscriptionRole: role = '', isVerified } = currentUser
    const rewardedAccess = (level === 0 && role === 'Noob')
      || (level === 1 && role === 'Pro')
      || (level === 4 && role === 'Idole' && isVerified === true)
    const directAccess = (level === 3 && role === 'Maître') || (level === 5 && role === 'Admis')

    if (rewardedAccess) {
      setBusy(true)
      let rewarded = false
      try { rewarded = await showUnityRewarded() } catch { rewarded = false }
      setBusy(false)
      if (rewarded) onOpenEmulator(emulator)
      else onShowSnack('Accès refusé (Bloqueur de Pub détecté)', theme.colors.error, 3000)
      return
    }
    if (directAccess) {
      onOpenEmulator(emulator)
      return
    }
    onShowSnack('Accès refusé', theme.colors.error, 3000)
  }

  return (
    <section className="absolute inset-0 z-[44] flex flex-col" style={{ background: theme.colors.primaryBackground }}>
      <header className="shrink-0 flex items-center px-4" style={{ height: 70, background: theme.colors.secondary, boxShadow: '0 2px 4px rgba(0,0,0,.25)' }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} aria-label="Retour" className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 8, background: theme.colors.primaryBackground, marginRight: 10 }}>
          <MIcon name="arrow_back" variant="rounded" size={25} color={theme.colors.primaryText} />
        </motion.button>
      </header>
      <div className="flex-1 overflow-y-auto no-scrollbar" style={{ background: `linear-gradient(to bottom, ${theme.colors.secondary} 0%, ${theme.colors.primaryBackground} 100%)` }}>
        <div className="p-3 flex flex-col" style={{ gap: 12 }}>
          {busy && <div className="flex justify-center py-3" aria-label="Chargement de la publicité"><span className="h-8 w-8 rounded-full border-[3px] border-white/30 border-t-white animate-spin" /></div>}
          <div className="grid grid-cols-3 items-start gap-x-[5px] gap-y-6">
            {records.map((emulator, index) => (
              <div key={emulator.id || emulator.reference || `${emulator.name}-${index}`} className="flex min-w-0 flex-col items-center">
                <motion.button whileTap={{ scale: 0.96 }} onClick={() => openEmulator(emulator)} aria-label={`Ouvrir ${emulator.name || 'Emulator'}`} className="overflow-hidden" style={{ width: 89, height: 89, padding: 2, borderRadius: 12, background: theme.colors.secondaryBackground }}>
                  <img src={emulator.image || 'https://i.ibb.co/fY7B6jcb/image.webp'} alt={emulator.name || 'Emulator'} className="w-full h-full object-cover" style={{ borderRadius: 10 }} loading="lazy" />
                </motion.button>
                <span className="mt-0.5 w-full text-center text-[18px] font-bold leading-tight" style={{ color: theme.colors.primaryText, fontFamily: theme.fonts.primary }}>{emulator.name || 'Emulator'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
