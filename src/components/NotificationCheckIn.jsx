import { useState } from 'react'
import { motion } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { currentUser } from '../data/userData.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

const formatCheckInCount = (count) => {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')}M`
  if (count >= 1_000) return `${(count / 1_000).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')}K`
  return String(count)
}

/** Reproduction locale du Flutter Notification_Check_In.
 *  Le dépôt n'ayant pas de backend Firestore connecté, l'état est conservé
 *  sur cet appareil (localStorage) et n'est pas synchronisé entre utilisateurs.
 */
export default function NotificationCheckIn({ notification }) {
  const userId = currentUser.uid
  const storageKey = `lvup-check-in:v2:${notification.reference}`

  const [state, setState] = useState(() => {
    const initialCount = Math.max(0, Number(notification.checkInCount) || 0)
    const initiallyChecked = (notification.checkInUsers || []).includes(userId)
    try {
      const stored = JSON.parse(window.localStorage.getItem(storageKey) || 'null')
      if (stored && typeof stored.checked === 'boolean') {
        return {
          count: Math.max(0, Number(stored.count) || 0),
          checked: stored.checked,
        }
      }
    } catch { /* stockage navigateur indisponible */ }
    return { count: initialCount, checked: initiallyChecked }
  })

  const toggleCheckIn = () => {
    const next = { checked: !state.checked, count: Math.max(0, state.count + (state.checked ? -1 : 1)) }
    setState(next)
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* stockage indisponible */ }
  }

  return (
    <div className="flex shrink-0 items-center justify-center p-2" style={{ gap: 3 }}>
      <motion.button
        type="button"
        onClick={toggleCheckIn}
        aria-label={state.checked ? t('Retirer le check-in') : t('Faire un check-in')}
        aria-pressed={state.checked}
        className="flex items-center justify-center"
        whileTap={{ scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 520, damping: 26 }}
      >
        <motion.span
          key={state.checked ? 'checked' : 'unchecked'}
          initial={{ scale: 0.88, opacity: 0.8 }}
          animate={{ scale: state.checked ? 1.06 : 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          className="flex"
        >
          <MIcon
            name={state.checked ? 'thumb_up' : 'thumb_up_off_alt'}
            size={state.checked ? 16 : 18}
            color={state.checked ? theme.colors.primary : theme.colors.secondaryText}
          />
        </motion.span>
      </motion.button>
      <motion.span
        key={state.count}
        initial={{ y: 3, opacity: 0.75 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="text-[14px]"
        style={{ color: theme.colors.primaryText }}
      >
        {formatCheckInCount(state.count)}
      </motion.span>
    </div>
  )
}
