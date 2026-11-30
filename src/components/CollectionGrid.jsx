import { motion } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { collections } from '../data/homeData.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

export default function CollectionGrid({ onSelect }) {
  return (
    <section>
      {/* Titre Collections : icon 35 + Rubik 800 20 */}
      <motion.div
        initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
        className="flex items-center gap-2 px-3"
      >
        <MIcon name="library_books" variant="outlined" size={35} color={theme.colors.primaryText} />
        <h2 style={{ fontFamily: theme.fonts.rubik }} className="pt-[5px] font-extrabold text-[20px]">
          <span style={{ color: theme.colors.primaryText }}>{t('Collections')}</span>
        </h2>
      </motion.div>

      {/* GridView 3 colonnes, spacing 10, aspect 1 */}
      <div className="grid grid-cols-3 gap-[10px] px-3">
        {collections.map((c, i) => {
          const bg = c.color === 'alternate' ? theme.colors.alternate : c.color
          return (
            <motion.button
              key={t(c.label)}
              initial={{ opacity: 0, y: 22, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-20px' }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 320, damping: 24 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => onSelect(c)}
              className="relative w-full aspect-square overflow-hidden text-left"
              style={{ background: bg, borderRadius: 20 }}
            >
              {c.image ? (
                // PNG TRANSPARENTS : aucune couleur de fond ajoutée derrière l'image,
                // c'est la couleur de collection de la tuile qui apparaît à travers.
                <div className="absolute inset-[5px] overflow-hidden" style={{ borderRadius: 20 }}>
                  <img src={c.image} alt={t(c.label)} className="w-full h-full object-cover" loading="lazy" />
                </div>
              ) : (
                <div className="absolute inset-[5px]" style={{ borderRadius: 20, background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,.5))' }} />
              )}
              {/* Overlay transparent → black */}
              <div className="absolute inset-[5px] pointer-events-none" style={{ borderRadius: 20, background: 'linear-gradient(to bottom, transparent, black)' }} />
              {c.icon === 'dashboard' && (
                <div className="absolute inset-0 flex items-center justify-center pb-6">
                  <MIcon name="dashboard" size={44} color={theme.colors.primaryText} />
                </div>
              )}
              <span
                className="absolute left-[15px] bottom-[15px] text-white font-bold text-[22px]"
                style={{ fontFamily: theme.fonts.montserrat }}
              >{t(c.label)}</span>
            </motion.button>
          )
        })}
      </div>
    </section>
  )
}
