import { motion, AnimatePresence } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { useHeaderModel } from '../models/HeaderModel.js'
import { theme } from '../theme.js'

// ═════════════════════════════════════════════════════════════
//  HeaderWidget — reproduction 1:1 de header_widget.dart
//  AppBar : bg primary, toolbarHeight 70, elevation 2, centerTitle false
//  Row spaceBetween / center :
//    gauche  : logo 55×55 (radius 12, bg primaryBackground, padding 2, clip 10)
//              + "Lv-UP" blanc 25 w800 + "STORE" #FBCB31 25 w800 (gap 5)
//              + "GAME Lv-UP" blanc (dessous)
//    droite  : badge notifications (IconButton 40, icône 40, couleur info)
// ═════════════════════════════════════════════════════════════
export default function Header({ onOpenNotifications }) {
  const { unreadCount } = useHeaderModel()

  return (
    <header
      className="shrink-0 z-40 flex items-center justify-between px-4"
      style={{
        height: 70,
        background: theme.colors.primary,
        boxShadow: '0 2px 4px rgba(0,0,0,.25)', // AppBar elevation: 2
      }}
    >
      {/* ─── Groupe gauche ─── */}
      <div className="flex items-center" style={{ gap: 10 }}>
        {/* Logo 55×55 */}
        <div
          className="shrink-0"
          style={{ width: 55, height: 55, background: theme.colors.primaryBackground, borderRadius: 12, padding: 2 }}
        >
          <img
            src="/assets/images/Lv-UP_STORE.png"
            alt="Lv-UP STORE"
            className="w-full h-full object-cover"
            style={{ borderRadius: 10 }}
          />
        </div>

        {/* Titre */}
        <div className="flex flex-col items-start justify-center min-w-0">
          <div className="flex items-center" style={{ gap: 5 }}>
            <span
              style={{
                fontFamily: theme.fonts.roboto, color: '#FFFFFF',
                fontSize: 25, fontWeight: 800, lineHeight: 1.1, letterSpacing: 0,
              }}
            >Lv-UP</span>
            <span
              style={{
                fontFamily: theme.fonts.roboto, color: '#FBCB31',
                fontSize: 25, fontWeight: 800, lineHeight: 1.1, letterSpacing: 0,
              }}
            >STORE</span>
          </div>
          <span
            style={{
              fontFamily: theme.fonts.roboto, color: '#FFFFFF',
              fontSize: 14, fontWeight: 400, letterSpacing: 0,
            }}
          >GAME Lv-UP</span>
        </div>
      </div>

      {/* ─── Notifications + badge ─── */}
      <div className="relative shrink-0">
        <button
          onClick={onOpenNotifications}
          aria-label="Notifications"
          className="flex items-center justify-center"
          style={{ width: 40, height: 40, borderRadius: 8 }}
        >
          <MIcon name="notifications" variant="sharp" size={40} color={theme.colors.info} />
        </button>

        {/* badges.Badge : cercle, error, elevation 4, padding 8, topEnd, scale animation */}
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 520, damping: 22 }}
              className="absolute flex items-center justify-center pointer-events-none"
              style={{
                top: -6, right: -6,
                minWidth: 24, height: 24, padding: '0 6px',
                borderRadius: 999,
                background: theme.colors.error,
                boxShadow: '0 2px 4px rgba(0,0,0,.35)', // elevation: 4
                color: '#FFFFFF', fontSize: 12, fontWeight: 600,
              }}
            >{unreadCount}</motion.span>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
