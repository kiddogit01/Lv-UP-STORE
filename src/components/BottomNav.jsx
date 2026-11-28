import { motion } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

// Navigation de démo (HeaderWidget réel à venir).
// Indicateur partagé (layoutId) → glisse d'un onglet à l'autre en ressort.
const ITEMS = [
  { id: 'home', label: 'Accueil', icon: 'home' },
  { id: 'game', label: 'Games', icon: 'sports_esports' },
  { id: 'salon', label: 'Salon', icon: 'forum' },
  { id: 'profile', label: 'Profil', icon: 'person' },
]

export default function BottomNav({ page, onNavigate }) {
  return (
    <nav
      className="shrink-0 flex justify-around items-center h-[64px] px-2 z-20"
      style={{ background: theme.colors.secondaryBackground, boxShadow: '0 -2px 10px rgba(0,0,0,.12)' }}
    >
      {ITEMS.map(({ id, label, icon }) => {
        const active = page === id
        return (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className="relative flex flex-col items-center justify-center gap-[3px] h-full flex-1"
          >
            {/* barre active (fondu + scaleX, sans layout animation) */}
            <motion.span
              initial={false}
              animate={{ scaleX: active ? 1 : 0.2, opacity: active ? 1 : 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 w-9 h-[3px] rounded-b-full origin-center"
              style={{ background: theme.colors.primary }}
            />

            <motion.span
              animate={active ? { scale: 1.1, y: -1 } : { scale: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex"
            >
              <MIcon name={icon} size={25} color={active ? theme.colors.primary : theme.colors.secondaryText} />
            </motion.span>

            <motion.span
              animate={{ opacity: active ? 1 : 0.75, y: active ? -1 : 0 }}
              transition={{ duration: 0.18 }}
              className="text-[11px]"
              style={{ color: active ? theme.colors.primary : theme.colors.secondaryText, fontWeight: active ? 700 : 500 }}
            >
              {t(label)}
            </motion.span>
          </button>
        )
      })}
    </nav>
  )
}
