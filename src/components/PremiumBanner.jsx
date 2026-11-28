import { motion } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

// Bannière "Supprimer les pubs" — hauteur 80, radius 21, bordure orange 1px
export default function PremiumBanner({ onActivate }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="mx-3 mt-4"
    >
      <div className="relative w-full h-[80px]" style={{ background: theme.colors.bannerOrange, borderRadius: 21 }}>
        <div className="absolute inset-[1px]" style={{ background: theme.colors.secondaryBackground, borderRadius: 20 }} />
        <MIcon name="not_interested" size={30} color={theme.colors.error} style={{ position: 'absolute', left: 15, top: 15 }} />
        <p className="absolute left-[47px] top-[20px] font-bold text-[18px]" style={{ color: theme.colors.bannerOrangeText }}>
          {t('Supprimer les pubs')}
        </p>
        <p className="absolute left-[17px] top-[45px] text-[14px]" style={{ color: theme.colors.secondaryText }}>
          {t('Paiement mensuel - 3.000 XOF')}
        </p>
        <motion.button
          whileTap={{ scale: 0.92 }}
          whileHover={{ scale: 1.04 }}
          onClick={onActivate}
          className="absolute right-[15px] top-[20px] h-[40px] px-4 flex items-center justify-center"
          style={{
            background: theme.colors.bannerOrange, borderRadius: 8,
            fontFamily: theme.fonts.montserrat, color: '#000', fontWeight: 800, fontSize: 16,
          }}
        >{t('Activer')}</motion.button>
      </div>
    </motion.section>
  )
}
