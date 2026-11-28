import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FaSolid, MIcon } from './MaterialIcon.jsx'
import { useGameModel } from '../models/GameModel.js'
import { queryGames, formatCompact } from '../data/gamesData.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

// Chips — valeurs reprises du Dart, bugs d'origine conservés (voir commentaires)
// ⚠️ fonction (et non constante) : les couleurs doivent être lues au rendu
//    pour suivre le changement de thème clair/sombre.
const chips = () => [
  { label: 'Tous',            value: '',        activeColor: theme.colors.primary, border: theme.colors.primary, activeWhen: '' },
  { label: 'PSP',             value: 'PSP',     activeColor: '#00BFFF', border: '#00BFFF', activeWhen: 'PSP' },
  { label: 'PS2',             value: 'PS2',     activeColor: '#1E22AA', border: '#1E22AA', activeWhen: 'PS2' },
  // BUG Dart : set 'PSVita' mais test == 'PsVita' → jamais actif. Reproduit tel quel.
  { label: 'PSvita',          value: 'PSVita',  activeColor: '#B800FF', border: '#B800FF', activeWhen: 'PsVita' },
  { label: 'PS3',             value: 'PS3',     activeColor: '#555555', border: '#555555', activeWhen: 'PS3' },
  // BUG Dart : set 'NWii' mais test == 'Wii' → jamais actif.
  { label: 'Nitendo Wii',     value: 'NWii',    activeColor: '#E0E0E0', border: '#E0E0E0', activeWhen: 'Wii' },
  // BUG Dart : set 'NWiiU' mais test == 'WiiU' → jamais actif.
  { label: 'Nitendo Wii U',   value: 'NWiiU',   activeColor: '#0082D1', border: '#0082D1', activeWhen: 'WiiU' },
  { label: 'Nitendo Switch',  value: 'NS',      activeColor: '#E60012', border: '#E60012', activeWhen: 'NS' },
  { label: 'PC',              value: 'PC',      activeColor: '#00FF41', border: '#00FF41', activeWhen: 'PC' },
]

// Mapping game_collection → libellé (Dart) — PS2 renvoie '' dans l'original !
function collectionLabel(c) {
  if (c === 'PSP') return 'PSP'
  if (c === 'PS2') return '' // bug Dart reproduit
  if (c === 'PSVita') return 'PSvita'
  if (c === 'NWii') return 'Nitendo Wii'
  if (c === 'NWiiU') return 'Nitendo Wii U'
  if (c === 'PS3') return 'PS3'
  if (c === 'NS') return 'Nitendo Switch'
  if (c === 'PC') return 'PC'
  return ''
}

export default function GamePage({ collection = '', onOpenGame }) {
  const model = useGameModel(collection)
  const games = queryGames(model)

  // La carte Collection de la Home met à jour le filtre (remplace le paramètre de route Flutter)
  useEffect(() => { model.setSearchCollection(collection) }, [collection])

  return (
    <div
      className="flex-1 overflow-y-auto no-scrollbar"
      style={{ background: `linear-gradient(to bottom, ${theme.colors.primary} 0%, ${theme.colors.primaryBackground} 100%)` }}
    >
      <div className="p-3 flex flex-col gap-[10px]">
        {/* ── Recherche : container h50, radius20, shadow, hint "Rechercher..." ── */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
          className="w-full h-[50px] flex items-center px-4 gap-2"
          style={{
            background: theme.colors.secondaryBackground, borderRadius: 20,
            boxShadow: '0 2px 5px rgba(0,0,0,.2)',
          }}
        >
          <FaSolid name="search" size={22} color={theme.colors.primaryText} />
          <input
            placeholder={t('Rechercher...')}
            maxLength={50}
            value={model.textController}
            onChange={(e) => model.onChanged(e.target.value.toUpperCase())}
            className="flex-1 bg-transparent outline-none text-[15px]"
            style={{ color: theme.colors.primaryText, caretColor: theme.colors.primaryText }}
          />
        </motion.div>

        {/* ── Chips horizontaux : 100x30, radius12, border 1 ── */}
        <div className="flex gap-[10px] overflow-x-auto no-scrollbar -mx-3 px-3 py-1">
          {chips().map((chip) => {
            const isActive = model.searchCollection === chip.activeWhen
            return (
              <motion.button
                key={t(chip.label)}
                whileTap={{ scale: 0.92 }}
                onClick={() => model.setSearchCollection(chip.value)}
                className="shrink-0 w-[100px] h-[30px] flex items-center justify-center"
                style={{
                  background: isActive ? chip.activeColor : theme.colors.alternate,
                  borderRadius: 12, border: `1px solid ${chip.border}`,
                  fontFamily: "'Roboto Condensed', sans-serif", fontSize: 14,
                  color: theme.colors.primaryText,
                }}
              >{t(chip.label)}</motion.button>
            )
          })}
        </div>

        {/* ── Liste des jeux (StreamBuilder) ── */}
        {games.length === 0 ? (
          <p className="text-center py-16" style={{ color: theme.colors.secondaryText }}>{t('Aucun jeu trouvé')}</p>
        ) : (
          <div className="flex flex-col gap-[10px]">
            {games.map((g, i) => (
              <motion.button
                key={g.reference}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.015, duration: 0.2, ease: 'easeOut' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onOpenGame(g)}
                className="w-full h-[200px] text-left p-[5px] flex gap-3"
                style={{
                  background: theme.colors.secondaryBackground, borderRadius: 12,
                  boxShadow: '0 2px 5px rgba(0,0,0,.2)',
                }}
              >
                <img src={g.gameCover} alt={g.gameName} className="w-[140px] h-full object-cover shrink-0" style={{ borderRadius: 7 }} />
                <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
                  <div>
                    <p className="font-bold text-[16px] truncate" style={{ fontFamily: theme.fonts.montserrat, color: theme.colors.primaryText }}>{g.gameName}</p>
                    <p className="font-semibold text-[14px]" style={{ color: theme.colors.secondaryText }}>{t(g.categorie)}</p>
                  </div>
                  <p className="text-[13px] leading-snug line-clamp-5" style={{ color: theme.colors.secondaryText }}>{t(g.description)}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[13px]" style={{ color: theme.colors.primaryText }}>{collectionLabel(g.gameCollection)}</span>
                    <span className="flex items-center gap-1">
                      <span className="text-[13px]" style={{ color: theme.colors.primaryText }}>{formatCompact(g.downloadCount)}</span>
                      <MIcon name="download" variant="sharp" size={20} color={theme.colors.primaryText} />
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
