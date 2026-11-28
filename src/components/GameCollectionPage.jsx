import { motion } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import SpinKitFadingFour, { useStreamData } from './Spinner.jsx'
import { queryGames } from '../data/gamesData.js'
import { appBarColor } from '../data/collectionColors.js'
import { theme } from '../theme.js'
import { useGameCollectionModel } from '../models/GameCollectionModel.js'
import { t } from '../i18n.js'

// ═══════════════════════════════════════════════════════════════
//  GameCollectionWidget — route /NSwitchCollection?collection=…
//  AppBar couleur collection (70, elevation 2, sans leading implicite)
//  Body : dégradé [collection, primaryBackground] top→bottom,
//  SingleChildScrollView(Bouncing) → padding 12 → Wrap(12, 12)
//  Cartes jeu 155×245, secondaryBackground r12, padding 5,
//  image cover r8 en BoxFit.cover (165×220)
// ═══════════════════════════════════════════════════════════════

const TITLES = {
  PSP: 'PSP Collection',
  PS2: 'PS2 Collection',
  PSVita: 'PSVita Collection',
  PS3: 'PS3 Collection',
  NWii: 'Nitendo Wii Collection',
  NWiiU: 'Nitendo Wii U Collection',
  NS: 'Nitendo Switch Collection',
  PC: 'PC Collection',
  CG: 'Cloud Gaming Collection',
}

export default function GameCollectionPage({ collection = '', onBack, onOpenGame }) {
  // GameCollectionModel (game_collection_model.dart) : modèle vide → aucun état
  useGameCollectionModel()

  const accent = appBarColor(collection)
  const games = useStreamData(queryGames({ searchCollection: collection }))

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: theme.colors.primaryBackground }}>
      {/* ─── AppBar ─── */}
      <header
        className="shrink-0 flex items-center px-4"
        style={{ height: 70, background: accent, boxShadow: '0 2px 4px rgba(0,0,0,.25)' }}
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
        <span
          className="font-bold text-[21px] truncate"
          style={{ fontFamily: theme.fonts.montserrat, color: '#FFFFFF' }}
        >
          {t(TITLES[collection] || '')}
        </span>
      </header>

      {/* ─── Body ─── */}
      <div
        className="flex-1 overflow-y-auto no-scrollbar"
        style={{ background: `linear-gradient(to bottom, ${accent} 0%, ${theme.colors.primaryBackground} 100%)` }}
      >
        <div className="p-3">
          {!games ? (
            <div className="w-full flex items-center justify-center py-16">
              <SpinKitFadingFour size={50} color={theme.colors.primary} />
            </div>
          ) : (
            <div className="flex flex-wrap" style={{ gap: 12 }}>
              {games.map((g) => (
                <motion.button
                  key={g.reference}
                  whileTap={{ scale: 0.96 }}
                  whileHover={{ y: -4 }}
                  onClick={() => onOpenGame(g)}
                  className="shrink-0 overflow-hidden"
                  style={{
                    width: 155, height: 245,
                    background: theme.colors.secondaryBackground,
                    borderRadius: 12,
                    padding: 5,
                  }}
                >
                  <div className="w-full h-full overflow-hidden" style={{ borderRadius: 8 }}>
                    <img
                      src={g.gameCover}
                      alt={g.gameName}
                      loading="lazy"
                      className="object-cover"
                      style={{ width: 165, height: 220 }}
                    />
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
