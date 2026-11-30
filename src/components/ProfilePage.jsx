import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaSolid, MIcon } from './MaterialIcon.jsx'
import { shimmerColor, statusDotColor, statusShadowColor, adsDotColor, adsShadowColor, adsLabel } from '../models/ProfileModel.js'
import { currentUser } from '../data/userData.js'
import { profilePhotoFor } from '../data/profileBadges.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

// "…maybeHandleOverflow(maxChars: 12, replacement: '…')"
const clampName = (name) => (name.length > 12 ? name.slice(0, 12) + '…' : name)

// Icônes exactes du Dart : settings_sharp, FaIcon(crown), headset_mic, verified, logout
// ⚠️ La couleur vient de FlutterFlowTheme.of(context).primaryText → elle doit être
//    lue AU RENDU (sinon elle reste figée sur la valeur du thème clair).
const MENU = () => [
  { key: 'Setting',           label: 'Paramètres',  icon: <MIcon name="settings" variant="sharp" size={30} color={theme.colors.primaryText} /> },
  { key: 'Abonnements',       label: 'Abonements',  icon: <FaSolid name="crown" size={28} color={theme.colors.primaryText} /> },
  { key: 'SettingAssistance', label: 'Assistance',  icon: <MIcon name="headset_mic" size={30} color={theme.colors.primaryText} /> },
  { key: 'SettingKiddo',      label: 'キKiddoシ',    icon: <MIcon name="verified" size={30} color={theme.colors.primaryText} /> },
  { key: 'SettingLogout',     label: 'Deconnexion', icon: <MIcon name="logout" size={30} color={theme.colors.primaryText} />, last: true },
]

export default function ProfilePage({ onShowSnack, onOpenSheet, onLevelPopup }) {
  // var hasTextTriggered = false;  (état du _ProfileWidgetState, pas du Model)
  const [hasTextTriggered, setHasTextTriggered] = useState(false)

  const u = currentUser
  const level = u.subcriptionLevel ?? 0
  const role = u.subscriptionRole ?? ''
  const isVerifiedBadge =
    (u.isVerified === true && level === 4 && role === 'Idole') || (level === 5 && role === 'Admis')

  // Bouton edit (crayon) — Dart : if (currentUserDocument?.subcriptionLevel >= 2)
  const handleEdit = () => {
    if (level >= 2) {
      onOpenSheet('SettingEditProfile')   // showModalBottomSheet(SettingEditProfileWidget)
    } else {
      onShowSnack(t('Accès refusé, Niveau 2 requis !'), theme.colors.error, 2000)
      onLevelPopup?.()                    // showDialog(PopUpGamesLevel2Widget)
    }
  }

  // ID : copie + snackbar "ID copié" (bg info) + notification locale
  const handleCopyId = async () => {
    try { await navigator.clipboard.writeText(u.uid) } catch { /* fallback silencieux */ }
    setHasTextTriggered(true) // déclenche le fade 300ms de l'ID
    onShowSnack(t('ID copié'), theme.colors.info, 3000)
    // actions.localNotifications(t('ID copié'), '⚠️ Attention, ne le partager pas avec n'importe qui !')
  }

  const hasNameShimmer = (level === 3 && role === 'Maître')
    || (level === 4 && role === 'Idole')
    || (level === 5 && role === 'Admis')
  const baseShimmer = shimmerColor(level, role, theme.colors)

  return (
    <div
      className="flex-1 overflow-y-auto no-scrollbar"
      style={{ background: `linear-gradient(to bottom, ${theme.colors.primary} 0%, ${theme.colors.primaryBackground} 100%)` }}
    >
      <div className="p-3 flex flex-col gap-3">

        {/* ═══ CARTE PROFIL — 280px ═══ */}
        <div
          className="relative w-full"
          style={{
            height: 280,
            borderRadius: 16,
            border: '1px solid rgba(0,0,0,.08)',
            boxShadow: '0 0 4px rgba(0,0,0,.2), 0 0 1px rgba(0,0,0,.2)',
            background: 'linear-gradient(to bottom, #0077D4 0%, ' + theme.colors.primary + ' 50%)',
            overflow: 'hidden',
          }}
        >
          {/* fond interne secondaryBackground, radius 16 */}
          <div className="absolute inset-0" style={{ background: theme.colors.secondaryBackground, borderRadius: 16 }} />

          {/* Avatar 110px */}
          <div className="absolute left-0 right-0 top-[24px] flex justify-center">
            <div
              className="relative"
              style={{
                width: 110, height: 110, borderRadius: '50%',
                background: `linear-gradient(to bottom, ${theme.colors.primary}, ${theme.colors.secondary})`,
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <MIcon name="person" variant="sharp" size={80} color="rgba(18,32,62,0.3)" />
              </div>
              <div className="absolute inset-[1px] rounded-full overflow-hidden">
                <img src={profilePhotoFor(u)} alt="avatar" className="w-full h-full object-cover" />
              </div>
              <div className="absolute inset-0 rounded-full" style={{ border: `1px solid ${theme.colors.primary}` }} />
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleEdit}
                className="absolute -right-1 -bottom-1 flex items-center justify-center"
                style={{ width: 40, height: 40, borderRadius: 16, background: theme.colors.primary, boxShadow: '0 2px 6px rgba(0,0,0,.25)' }}
              >
                <MIcon name="edit" size={24} color={theme.colors.info} />
              </motion.button>
            </div>
          </div>

          {/* Nom + badge vérifié (sous l'avatar) */}
          <div className="absolute left-0 right-0 top-[140px] flex items-center justify-center gap-[5px] px-4">
            <span
              className={`${hasNameShimmer ? 'profile-shimmer-name' : ''} font-bold text-[20px] truncate`}
              style={{
                ...(hasNameShimmer ? {
                  backgroundImage: `linear-gradient(90deg, ${baseShimmer} 20%, #FFFFFF 40%, ${baseShimmer} 60%)`,
                  color: baseShimmer,         // fallback si background-clip non supporté
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                } : { color: theme.colors.primaryText }),
                maxWidth: '70%',
              }}
            >{clampName(u.displayName || 'Gamer Lv')}</span>
            {isVerifiedBadge && <MIcon name="verified" size={24} color={theme.colors.primary} />}
          </div>

          {/* ID : "ID:" + uid copiable */}
          <div className="absolute left-0 right-0 top-[170px] flex items-center justify-center gap-[3px] px-4">
            <span className="text-[14px] font-medium leading-none" style={{ fontFamily: theme.fonts.roboto, color: theme.colors.secondaryText }}>ID:</span>
            <button onClick={handleCopyId} className="inline-flex max-w-[60%] items-center overflow-hidden p-0 text-[12px] leading-none truncate" style={{ fontFamily: theme.fonts.roboto, color: theme.colors.secondaryText }}>
              <AnimatePresence mode="wait">
                <motion.span
                  key={hasTextTriggered ? 'after' : 'before'}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                >{u.uid}</motion.span>
              </AnimatePresence>
            </button>
          </div>

          {/* séparateur noir (bottom 70) */}
          <div className="absolute left-0 right-0 bottom-[70px] h-px" style={{ background: '#000' }} />

          {/* Barre du bas 70px : statut | pubs */}
          <div
            className="absolute left-0 right-0 bottom-0 flex items-center justify-evenly overflow-hidden"
            style={{ height: 70, background: theme.colors.secondaryBackground, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}
          >
            {/* Colonne STATUT */}
            <div className="flex flex-col items-center gap-[3px]">
              <div
                className="flex items-center p-[5px] mt-[10px]"
                style={{ width: 100, height: 30, background: 'rgba(238,139,96,0.5)', borderRadius: 12, border: '1px solid #EA885D' }}
              >
                <span
                  className="shrink-0"
                  style={{
                    width: 10, height: 10, borderRadius: '50%',
                    background: statusDotColor(level, theme.colors),
                    boxShadow: `0 0 4px ${statusShadowColor(level)}`,
                  }}
                />
                <span className="ml-[17px] text-[13px] font-semibold truncate" style={{ color: theme.colors.secondaryText }}>{role || 'Noob'}</span>
              </div>
              <span className="text-[12px]" style={{ fontFamily: theme.fonts.roboto, color: theme.colors.secondaryText }}>statut</span>
            </div>

            {/* séparateur vertical — Container(width:1, height:100, color: secondaryBackground, border: Border.all(1)) */}
            <div style={{ width: 1, height: 100, background: '#000', opacity: 0.25, flexShrink: 0 }} />

            {/* Colonne PUBS */}
            <div className="flex flex-col items-center gap-[3px]">
              <div
                className="flex items-center p-[5px] mt-[10px]"
                style={{ width: 100, height: 30, background: 'rgba(238,139,96,0.5)', borderRadius: 12, border: '1px solid #EA885D' }}
              >
                <span
                  className="shrink-0"
                  style={{
                    width: 10, height: 10, borderRadius: '50%',
                    background: adsDotColor(u),
                    boxShadow: `0 0 4px ${adsShadowColor(u)}`,
                  }}
                />
                <span className="ml-[15px] text-[13px] font-semibold" style={{ color: theme.colors.secondaryText }}>{adsLabel(u)}</span>
              </div>
              <span className="text-[12px]" style={{ fontFamily: theme.fonts.roboto, color: theme.colors.secondaryText }}>{t('pubs')}</span>
            </div>
          </div>
        </div>

        {/* ═══ CARTE MENU — 400px ═══ */}
        <div
          className="w-full overflow-hidden flex flex-col"
          style={{
            height: 400,
            background: theme.colors.secondaryBackground,
            borderRadius: 20,
            border: '1px solid rgba(0,0,0,.08)',
            boxShadow: '0 0 4px rgba(0,0,0,.2), 0 0 1px rgba(0,0,0,.2)',
          }}
        >
          {MENU().map(({ key, label, icon, last }) => (
            <motion.button
              key={key}
              whileTap={{ scale: 0.99 }}
              onClick={() => onOpenSheet(key)}
              className="relative w-full text-left block shrink-0"
              style={{
                height: last ? 78 : 80,
                background: theme.colors.secondaryBackground,
                borderTopLeftRadius: key === 'Setting' ? 20 : 0,
                borderTopRightRadius: key === 'Setting' ? 20 : 0,
                borderBottomLeftRadius: last ? 22 : 0,
                borderBottomRightRadius: last ? 22 : 0,
              }}
            >
              <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center">
                {icon}
              </div>
              <div className="absolute left-[55px] top-1/2 -translate-y-1/2">
                <span className="text-[20px] font-bold" style={{ color: theme.colors.primaryText }}>{t(label)}</span>
              </div>
              {!last && <div className="absolute left-0 right-0 bottom-0 h-px" style={{ background: '#000', opacity: 0.08 }} />}
            </motion.button>
          ))}
        </div>

        {/* ═══ FOOTER ═══ */}
        <p className="text-center text-[13px]" style={{ color: theme.colors.primaryText }}>
          Lv-UP STORE - GAME Lv-UP  ©2026
        </p>
      </div>

    </div>
  )
}
