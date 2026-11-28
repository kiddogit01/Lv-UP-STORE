import { motion } from 'framer-motion'
import { FaBrand, MIcon } from './MaterialIcon.jsx'
import { socials, footerLinks } from '../data/homeData.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

// Icônes marques en SVG (lucide ne les fournit plus) — équivalent FontAwesomeBrands
const BrandIcon = ({ name, color }) => {
  const p = { width: 35, height: 35, viewBox: '0 0 24 24', fill: color }
  if (name === 'youtube') return (<svg {...p}><path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z"/></svg>)
  if (name === 'facebook') return (<svg {...p}><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.49h-2.8V24C19.62 23.1 24 18.1 24 12.07Z"/></svg>)
  if (name === 'whatsapp') return (<svg {...p}><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.1 4.49.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.76-.72 2-1.42.25-.7.25-1.3.18-1.42-.08-.12-.28-.2-.57-.34ZM12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.85 9.85 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.82 9.82 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.87-9.9 9.87Zm8.42-18.3A11.82 11.82 0 0 0 12.04 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41Z"/></svg>)
  // TikTok
  return (<svg {...p}><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z"/></svg>)
}

const footerIcon = (name) => {
  const color = theme.colors.primaryText
  if (name === 'home')    return <MIcon name="maps_home_work" variant="rounded" size={24} color={color} />
  if (name === 'privacy') return <MIcon name="privacy_tip" size={24} color={color} />
  return <MIcon name="gavel" size={24} color={color} />
}

export function SocialGrid() {
  return (
    <section>
      <motion.h2
        initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
        style={{ fontFamily: theme.fonts.rubik }}
        className="px-3 pt-[10px] font-black text-[20px]"
      >
        <span style={{ color: theme.colors.primaryText }}>{t('NOUS SUIVRE')}</span>
      </motion.h2>
      <div className="grid grid-cols-4 gap-[10px] px-3 mt-2">
        {socials.map((s, i) => (
          <motion.a
            key={s.label} href={s.url} target="_blank" rel="noreferrer"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            whileTap={{ scale: 0.93 }} whileHover={{ y: -3 }}
            className="relative w-full aspect-square block"
            style={{ background: `linear-gradient(to bottom, ${s.gradient[0]}, ${s.gradient[1]})`, borderRadius: 20 }}
          >
            <div className="absolute inset-[1px] flex flex-col items-center" style={{ background: theme.colors.secondaryBackground, borderRadius: 20 }}>
              <div className="mt-[22%]"><FaBrand name={s.icon} size={35} color={s.brand} /></div>
              <span className="absolute bottom-[15px] font-semibold text-[14px]" style={{ color: s.brand }}>{s.label}</span>
            </div>
          </motion.a>
        ))}
      </div>
    </section>
  )
}

export function FooterLinks() {
  return (
    <div className="grid grid-cols-3 gap-[10px] px-3 pt-[5px] pb-3">
      {footerLinks.map((l, i) => (
        <motion.a
          key={t(l.label)} href={l.url} target="_blank" rel="noreferrer"
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ delay: i * 0.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-[5px] p-[7px] aspect-[2.8/1]"
          style={{
            background: theme.colors.secondaryBackground, borderRadius: 15,
            border: `1px solid ${theme.colors.secondaryText}`,
          }}
        >
          {footerIcon(l.icon)}
          <span className="text-[14px]" style={{ color: theme.colors.primaryText }}>{t(l.label)}</span>
        </motion.a>
      ))}
    </div>
  )
}
