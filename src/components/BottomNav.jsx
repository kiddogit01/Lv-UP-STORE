import { MIcon } from './MaterialIcon.jsx'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

// BottomNavigationBar exact de NavBarPage dans main.dart FlutterFlow.
const ITEMS = [
  { id: 'home', label: 'Accueil', icon: 'home', size: 40 },
  { id: 'game', label: 'Jeux', icon: 'videogame_asset', size: 40 },
  { id: 'salon', label: 'Salon', icon: 'chat', size: 35 },
  { id: 'profile', label: 'Profile', icon: 'person', size: 40 },
]

export default function BottomNav({ page, onNavigate }) {
  return (
    <nav
      aria-label="Navigation principale"
      className="z-20 flex h-[56px] w-full shrink-0 items-stretch"
      style={{
        background: theme.colors.secondaryBackground,
        boxShadow: '0 -2px 8px rgba(0,0,0,.16)',
      }}
    >
      {ITEMS.map(({ id, label, icon, size }) => {
        const active = page === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            aria-current={active ? 'page' : undefined}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-center"
          >
            <MIcon
              name={icon}
              variant={active ? 'filled' : 'outlined'}
              size={size}
              color={active ? theme.colors.primary : theme.colors.secondaryText}
            />
            {active && (
              <span
                className="text-[12px] leading-[14px]"
                style={{ color: theme.colors.primary }}
              >
                {t(label)}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
