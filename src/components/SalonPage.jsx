import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { useSalonModel } from '../models/SalonModel.js'
import { querySalons } from '../data/salonData.js'
import { currentUser, unbanSalonIfExpired } from '../data/userData.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

export default function SalonPage({ onOpenSalon, onShowSnack }) {
  const model = useSalonModel()
  const [salons] = useState(querySalons)   // StreamBuilder : data dispo immédiatement
  const [popupSalon, setPopupSalon] = useState(null) // SalonPopUpLevelWidget

  // onPageLoad : si ban expiré + raison non vide → reset (unbanSalonIfExpired)
  useEffect(() => {
    const patch = unbanSalonIfExpired(currentUser)
    if (patch) console.log('[Salon] unban appliqué', patch)
  }, [])

  // Tap sur une carte salon
  const handleSalonTap = (salon) => {
    if (model.expandedSalonRef !== salon.reference) {
      model.setExpandedSalonRef(salon.reference) // 1er tap → ouvre la description
      return
    }
    // 2e tap sur la même carte → vérification du niveau d'accès
    if ((currentUser.subcriptionLevel ?? 0) >= salon.levelAcces) {
      onOpenSalon(salon)                          // pushNamed(SalonGeneral, salonRef)
    } else {
      onShowSnack(t('Accès refusé, niveau {n} requis', { n: salon.levelAcces }), theme.colors.error, 4000)
      setPopupSalon(salon)                        // showDialog(SalonPopUpLevelWidget)
    }
  }

  return (
    <div
      className="flex-1 relative overflow-hidden"
      style={{ background: `linear-gradient(to bottom, ${theme.colors.primary} 0%, ${theme.colors.primaryBackground} 100%)` }}
      onClick={() => model.setExpandedSalonRef(null)} /* InkWell fond : replie tout */
    >
      {/* Le fond remonte le clic au parent (InkWell du Container) → reset de l'état */}
      <div className="absolute inset-0 overflow-y-auto no-scrollbar">
        <div className="p-3 min-h-full" onClick={() => model.setExpandedSalonRef(null)}>
          <>
              {/* addToStart(SizedBox(height: 60)) */}
              <div style={{ height: 60 }} />
              <div className="flex flex-col" style={{ gap: 12 }}>
                {salons.map((salon) => {
                  const expanded = model.expandedSalonRef === salon.reference
                  return (
                    <motion.button
                      key={salon.reference}
                      layout
                      onClick={(e) => { e.stopPropagation(); handleSalonTap(salon) }}
                      animate={{
                        width: expanded ? 500 : 115,
                        height: expanded ? 150 : 115,
                      }}
                      transition={{ duration: 0.1, ease: 'easeIn' }}
                      style={{
                        maxWidth: '100%',
                        background: theme.colors.secondaryBackground,
                        boxShadow: '0 2px 5px rgba(0,0,0,.2)',
                        borderRadius: 12,
                        padding: 7,
                        textAlign: 'left',
                        overflow: 'hidden',
                      }}
                    >
                      <div className="flex gap-[10px] items-start">
                        <img
                          src={salon.photo} alt={t(salon.name)}
                          className="shrink-0 object-cover"
                          style={{ width: 100, height: 100, borderRadius: 8 }}
                        />
                        {expanded && (
                          <motion.p
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
                            className="flex-1 min-w-0 line-clamp-5"
                            style={{ color: theme.colors.secondaryText, fontSize: 12, lineHeight: 1.35 }}
                          >{t(salon.description)}</motion.p>
                        )}
                      </div>
                      {expanded && (
                        <motion.p
                          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                          className="mt-[10px] w-full text-center font-semibold text-[16px]"
                          style={{ fontFamily: theme.fonts.roboto, color: theme.colors.primaryText }}
                        >-- {t(salon.name)} --</motion.p>
                      )}
                    </motion.button>
                  )
                })}
              </div>
          </>
        </div>
      </div>

      {/* ── Overlay "Lv-UP ZONE" : h70, dégradé 0x80000000 → transparent, blur 2 ── */}
      <div
        className="absolute top-0 left-0 right-0 h-[70px] pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 90%)',
          backdropFilter: 'blur(2px)',
          WebkitBackdropFilter: 'blur(2px)',
        }}
      >
        <div className="h-full flex items-start justify-center pt-3 gap-[5px]">
          <span className="font-extrabold text-[25px]" style={{ fontFamily: "'JetBrains Mono', monospace", color: '#00F0FF' }}>Lv-UP</span>
          <span className="font-extrabold text-[25px]" style={{ fontFamily: "'JetBrains Mono', monospace", color: '#00F0FF' }}>ZONE</span>
        </div>
      </div>

      {/* ── SalonPopUpLevelWidget (placeholder — envoie son code) ── */}
      <AnimatePresence>
        {popupSalon && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/60"
            onClick={() => setPopupSalon(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="w-full bg-white rounded-[24px] p-6 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button onClick={() => setPopupSalon(null)} className="float-right w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <MIcon name="close" size={16} color={theme.colors.primaryText} />
              </button>
              <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{ background: 'rgba(255,89,100,.12)' }}>
                <MIcon name="lock" size={30} color={theme.colors.error} />
              </div>
              <h3 className="mt-4 text-[19px] font-extrabold" style={{ fontFamily: theme.fonts.montserrat, color: theme.colors.primaryText }}>
                {t('Salon verrouillé')}
              </h3>
              <p className="mt-2 text-[14px]" style={{ color: theme.colors.secondaryText }}>
                <b>{t(popupSalon.name)}</b> {t('nécessite le')} <b>{t('niveau')} {popupSalon.levelAcces}</b>.<br />
                {t('Ton niveau actuel :')} <b>{currentUser.subcriptionLevel}</b>.
              </p>
              <p className="mt-3 text-[12px]" style={{ color: theme.colors.secondaryText }}>
                → Envoie-moi <b>salon_pop_up_level_widget</b> pour la version exacte.
              </p>
              <button
                onClick={() => setPopupSalon(null)}
                className="mt-5 w-full h-[44px] rounded-xl text-white font-bold"
                style={{ background: theme.colors.primary }}
              >{t('Compris')}</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
