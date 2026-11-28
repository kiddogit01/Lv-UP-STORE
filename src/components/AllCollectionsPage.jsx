import { motion } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { allCollectionsCards } from '../data/allCollectionsData.js'
import { currentUser } from '../data/userData.js'
import { theme } from '../theme.js'
import { useAllCollectionsModel } from '../models/AllCollectionsModel.js'
import { t } from '../i18n.js'

// ═══════════════════════════════════════════════════════════════
//  AllCollectionsWidget — route /allCollections
//  AppBar primary (70, elevation 2) : uniquement le bouton retour
//  Body : dégradé [primary → primaryBackground], padding 12,
//  cartes 130px de haut (secondaryBackground r12, padding 5),
//  image 100×130 r7 + colonne titre / description / compteur.
//  Bannière pub 320×50 si niveau ∉ {3, 5} et rôle ≠ Admis.
// ═══════════════════════════════════════════════════════════════

export default function AllCollectionsPage({ onBack, onOpen, onShowSnack }) {
  // AllCollectionsModel : searchGame / searchCollection existent mais ne sont
  // pas utilisés dans le widget Dart (reliquat FlutterFlow) → reproduits tels quels.
  useAllCollectionsModel()

  const level = currentUser.subcriptionLevel ?? 0
  const role = currentUser.subscriptionRole ?? ''

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: theme.colors.primaryBackground }}>
      {/* ─── AppBar ─── */}
      <header
        className="shrink-0 flex items-center px-4"
        style={{ height: 70, background: theme.colors.primary, boxShadow: '0 2px 4px rgba(0,0,0,.25)' }}
      >
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          className="flex items-center justify-center shrink-0"
          style={{
            width: 40, height: 40, borderRadius: 8,
            background: theme.colors.primaryBackground,
            marginRight: 10,
          }}
        >
          <MIcon name="arrow_back" variant="rounded" size={25} color={theme.colors.primaryText} />
        </motion.button>
      </header>

      {/* ─── Body ─── */}
      <div
        className="flex-1 overflow-y-auto no-scrollbar"
        style={{ background: `linear-gradient(to bottom, ${theme.colors.primary} 0%, ${theme.colors.primaryBackground} 100%)` }}
      >
        <div className="p-3 flex flex-col" style={{ gap: 10 }}>
          {allCollectionsCards.map((card) => (
            <motion.button
              key={card.key}
              whileTap={{ scale: 0.985 }}
              whileHover={{ y: -3 }}
              onClick={() => onOpen(card)}
              className="w-full text-left overflow-hidden"
              style={{
                height: 130,
                background: theme.colors.secondaryBackground,
                borderRadius: 12,
                padding: 5,
              }}
            >
              <div className="flex h-full items-stretch" style={{ gap: 12 }}>
                {/* Visuel 100×130, radius 7, BoxFit.cover */}
                <div className="shrink-0 overflow-hidden" style={{ width: 100, borderRadius: 7 }}>
                  <img
                    src={card.image}
                    alt={t(card.title)}
                    loading="lazy"
                    className="w-full h-full object-cover"
                    style={{ width: 100, height: 130 }}
                  />
                </div>

                {/* Colonne : titre / description / compteur (spaceBetween, gap 5) */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5" style={{ gap: 5 }}>
                  <p
                    className="text-[18px] font-bold leading-tight"
                    style={{ fontFamily: theme.fonts.primary, color: theme.colors.primaryText }}
                  >
                    {t(card.title)}
                  </p>
                  <p
                    className="text-[14px] leading-snug line-clamp-3"
                    style={{ fontFamily: theme.fonts.secondary, color: theme.colors.secondaryText }}
                  >
                    {t(card.description)}
                  </p>
                  <div className="flex items-center">
                    <span
                      className="font-bold text-[14px]"
                      style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}
                    >
                      {t(card.countLabel)}
                    </span>
                    <span
                      className="text-[14px]"
                      style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}
                    >
                      {card.count}
                    </span>
                  </div>
                </div>
              </div>
            </motion.button>
          ))}

          {/* UnityBannerAdWidget 320×50 */}
          {level !== 3 && level !== 5 && role !== 'Admis' && (
            <div
              className="flex items-center justify-center self-center"
              style={{ width: 320, height: 50, borderRadius: 8, background: 'rgba(0,0,0,.06)', border: '1px dashed rgba(0,0,0,.18)' }}
            >
              <span className="text-[11px]" style={{ color: theme.colors.secondaryText }}>
                UnityBannerAdWidget 320×50 → emplacement Monetag
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
