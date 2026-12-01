import { FaBrand, MIcon } from './MaterialIcon.jsx'
import { socials, footerLinks } from '../data/homeData.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

const footerIcon = (name) => {
  const color = theme.colors.primaryText
  if (name === 'home')    return <MIcon name="maps_home_work" variant="rounded" size={24} color={color} />
  if (name === 'privacy') return <MIcon name="privacy_tip" size={24} color={color} />
  return <MIcon name="gavel" size={24} color={color} />
}

export function SocialGrid() {
  return (
    <section>
      <h2
        style={{ fontFamily: theme.fonts.rubik }}
        className="px-3 pt-[10px] font-black text-[20px]"
      >
        <span style={{ color: theme.colors.primaryText }}>{t('NOUS SUIVRE')}</span>
      </h2>
      <div className="grid grid-cols-4 gap-[10px] px-3 mt-2">
        {socials.map((s) => (
          <a
            key={s.label} href={s.url} target="_blank" rel="noreferrer"
            className="relative block aspect-square w-full"
            style={{ background: `linear-gradient(to bottom, ${s.gradient[0]}, ${s.gradient[1]})`, borderRadius: 20 }}
          >
            <div className="absolute inset-[1px] flex flex-col items-center justify-between py-3" style={{ background: theme.colors.secondaryBackground, borderRadius: 20 }}>
              <FaBrand name={s.icon} size={35} color={s.brand} />
              <span className="font-semibold text-[14px] leading-none" style={{ color: s.brand }}>{s.label}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

export function FooterLinks() {
  return (
    <div className="grid grid-cols-3 gap-[10px] px-3 pt-[5px] pb-3">
      {footerLinks.map((l) => (
        <a
          key={t(l.label)} href={l.url} target="_blank" rel="noreferrer"
          className="flex items-center gap-[5px] p-[7px] aspect-[2.8/1]"
          style={{
            background: theme.colors.secondaryBackground, borderRadius: 15,
            border: `1px solid ${theme.colors.secondaryText}`,
          }}
        >
          {footerIcon(l.icon)}
          <span className="text-[14px]" style={{ color: theme.colors.primaryText }}>{t(l.label)}</span>
        </a>
      ))}
    </div>
  )
}
