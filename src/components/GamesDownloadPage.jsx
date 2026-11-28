import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MIcon, FaSolid, FaBrand } from './MaterialIcon.jsx'
import { appBarColor, downloadButtonColor, collectionLabel } from '../data/collectionColors.js'
import { getEmulator } from '../data/emulatorData.js'
import { formatCompact } from '../data/commentsData.js'
import { currentUser } from '../data/userData.js'
import { useGamesDownloadModel, showUnityInterstitial, dailyLimitFor, isNewDay } from '../models/GamesDownloadModel.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

// ═══════════════════════════════════════════════════════════════
//  GamesDownloadWidget (/gamesDownload?gameRef=…)
//  ⚠️ Version WEB : ANDROID uniquement → un seul bouton émulateur
//  et un seul tutoriel (Android). Les 10 drapeaux du modèle sont
//  conservés tels quels pour rester aligné sur le Dart.
// ═══════════════════════════════════════════════════════════════

const openURL = (url) => { if (url) window.open(url, '_blank', 'noopener,noreferrer') }

export default function GamesDownloadPage({ game, onBack, onShowSnack }) {
  const model = useGamesDownloadModel()
  const emu = getEmulator(game.gameCollection)
  const [limitPopup, setLimitPopup] = useState(false)   // DailyDownloadWidget

  const u = currentUser
  const level = u.subcriptionLevel ?? 0
  const role = u.subscriptionRole ?? ''
  const accent = appBarColor(game.gameCollection)
  const btnColor = downloadButtonColor(game.gameCollection)

  // Setter du drapeau du modèle associé au bouton cliqué
  const SETTERS = {
    android: model.setInterstitialShownAndroid,
    file1: model.setInterstitialShownFile1,
    file2: model.setInterstitialShownFile2,
    file3: model.setInterstitialShownFile3,
    game: model.setInterstitialShownGame,
  }

  // ═══ Flux Dart commun à tous les boutons ═══
  //   key       : drapeau du modèle (+ clé du bouton)
  //   url       : launchURL(url)
  //   countGame : boutons émulateur / jeu → download_count += 1 sur le doc
  //   ↑ Les refus d'accès (« Accès refusé », bloqueur de pub) sont
  //     volontairement retirés : à ré-implémenter proprement plus tard.
  const handleDownload = async ({ key, url, countGame = false }) => {
    // 1. Nouveau jour → reset du compteur
    if (isNewDay(u.lastDownloadDate)) {
      u.lastDownloadDate = new Date()
      u.dailyDownloadCount = 0
    }

    // 2. Limite quotidienne par niveau
    const count = u.dailyDownloadCount
    const limitReached =
      (level === 0 && count >= 3) ||
      (level === 1 && count >= 6) ||
      (level === 2 && count >= 12)

    if (limitReached) {
      setLimitPopup(true)   // DailyDownloadWidget
      onShowSnack(`${t('Limite quotidienne atteinte pour votre niveau')} ${level}`, theme.colors.error, 3000)
      return
    }

    // 3. Au-delà de 9999 pour les niveaux ≥ 3 → rien
    if (level >= 3 && count >= 9999) return

    // 4. Pub interstitielle pour les niveaux 0, 1, 2 et 4
    //    (le résultat n'est pas encore bloquant — voir plus tard)
    if (level === 0 || level === 1 || level === 2 || level === 4) {
      const shown = await showUnityInterstitial(level)
      SETTERS[key]?.(shown)                       // _model.interstitialShown… = shown
    }

    // 5. Ouverture du lien + compteurs
    openURL(url)
    u.dailyDownloadCount += 1
    if (countGame) game.downloadCount += 1
  }

  const collection = game.gameCollection
  const showStep2 = ['NS', 'PSVita', 'PS2', 'PS3'].includes(collection)
  const showTwoFiles = collection === 'NS' || collection === 'PSVita'
  const showThirdFile = collection === 'PS2' || collection === 'PS3'
  const step3Number = showStep2 ? '3' : '2'
  const step4Number = collection === 'NS' || collection === 'PSVita' ? '4' : '3'

  const androidYoutube = game.tutorielAndroidYoutube
  const androidVideo = game.tutorielAndroidVideo
  const hasAndroidTuto = Boolean(androidYoutube || androidVideo)

  return (
    <div className="absolute inset-0 z-50 flex flex-col" style={{ background: theme.colors.primaryBackground }}>
      {/* ─── AppBar (identique à la fiche, sans titre) ─── */}
      <header className="shrink-0 flex items-center px-4" style={{ height: 70, background: accent, boxShadow: '0 2px 4px rgba(0,0,0,.25)' }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack}
          className="flex items-center justify-center"
          style={{ width: 40, height: 40, borderRadius: 8, background: theme.colors.primaryBackground, marginRight: 10 }}>
          <MIcon name="arrow_back" variant="rounded" size={25} color={theme.colors.primaryText} />
        </motion.button>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar"
        style={{ background: `linear-gradient(to bottom, ${accent} 0%, ${theme.colors.primaryBackground} 100%)` }}>
        <div className="p-3 flex flex-col" style={{ gap: 16 }}>

          {/* 1. Cover + infos (identique à GamesDetail) */}
          <div className="w-full flex items-center" style={{ height: 200, gap: 10 }}>
            <div className="flex items-center justify-center shrink-0"
              style={{ width: 150, height: 210, background: theme.colors.secondaryBackground, borderRadius: 12, padding: 5 }}>
              <img src={game.gameCover} alt={game.gameName} className="w-full h-full object-cover" style={{ borderRadius: 8 }} />
            </div>
            <div className="flex-1 flex flex-col justify-between min-w-0 h-full py-1">
              <div>
                <p className="font-bold text-[16px] leading-tight" style={{ fontFamily: theme.fonts.montserrat, color: '#FFF' }}>{game.gameName}</p>
                <p className="font-semibold" style={{ color: 'rgba(255,254,254,0.6)' }}>{t(game.categorie)}</p>
              </div>
              <div className="flex items-center" style={{ gap: 12 }}>
                <div className="flex items-center">
                  <span style={{ color: theme.colors.primaryText }}>{formatCompact(game.downloadCount)}</span>
                  <MIcon name="download" variant="sharp" size={20} color={theme.colors.primaryText} />
                </div>
                <span className="font-bold text-[13px]" style={{ color: theme.colors.primaryText }}>{collectionLabel(collection)}</span>
              </div>
            </div>
          </div>

          {/* 2. Bloc étapes */}
          <div className="flex flex-col items-center" style={{ gap: 10 }}>
            {/* En-tête « Tutoriel de Téléchargement » */}
            <div className="flex items-center justify-center p-[5px]" style={{ gap: 5 }}>
              <FaSolid name="minus" size={20} color={theme.colors.secondaryText} />
              <FaSolid name="listOl" size={18} color={theme.colors.primaryText} />
              <span className="font-bold text-[16px]" style={{ fontFamily: theme.fonts.montserrat, color: theme.colors.primaryText }}>
                {t('Tutoriel de Téléchargement')}
              </span>
              <FaSolid name="minus" size={20} color={theme.colors.secondaryText} />
            </div>

            {/* ÉTAPE 1 — émulateur (Android uniquement) */}
            <div className="w-full" style={{ background: theme.colors.secondaryBackground, borderRadius: 16, border: `1px solid ${accent}`, padding: 12 }}>
              <div className="flex flex-col" style={{ gap: 10 }}>
                <StepHeader number="1" color={accent} label={t("Télécharger l'emulateur")} />
                {emu.emulatorAndroid ? (
                  <BigButton
                    label={t('Emulateur - Android')} color={btnColor}
                    onClick={() => handleDownload({ key: 'android', url: emu.emulatorAndroid, countGame: true })}
                  />
                ) : (
                  <p className="text-[13px]" style={{ color: theme.colors.secondaryText }}>{t('Aucun émulateur Android disponible.')}</p>
                )}
              </div>
            </div>

            {/* ÉTAPE 2 — firmware / prodkeys (NS, PSVita, PS2, PS3) */}
            {showStep2 && (
              <div className="w-full" style={{ background: theme.colors.secondaryBackground, borderRadius: 16, border: `1px solid ${accent}`, padding: 12 }}>
                <div className="flex flex-col" style={{ gap: 10 }}>
                  <StepHeader
                    number="2" color={accent}
                    label={t(collection === 'PSVita' ? 'Télécharger les deux Firmawer' : 'Télécharger le Firmawer et le ProdKey')}
                  />

                  {showTwoFiles && (
                    <div className="flex items-center justify-between" style={{ gap: 12 }}>
                      <div className="flex-1">
                        <BigButton
                          label={t(collection === 'PSVita' ? 'Firmawer 1' : 'Firmawer')} color={btnColor}
                          onClick={() => handleDownload({ key: 'file1', url: emu.file1 })}
                        />
                      </div>
                      <FaSolid name="exchangeAlt" size={24} color={theme.colors.primaryText} />
                      <div className="flex-1">
                        <BigButton
                          label={collection === 'PSVita' ? 'Firmawer 2' : 'ProdKeys'} color={btnColor}
                          onClick={() => handleDownload({ key: 'file2', url: emu.file2 })}
                        />
                      </div>
                    </div>
                  )}

                  {showThirdFile && (
                    <BigButton
                      label={collection === 'PS2' ? 'Bios' : t('Firmawer')} color={btnColor}
                      onClick={() => handleDownload({ key: 'file3', url: emu.file1 })}
                    />
                  )}
                </div>
              </div>
            )}

            {/* ÉTAPE 3 — fichier du jeu (pub attendue, résultat ignoré) */}
            <div className="w-full" style={{ background: theme.colors.secondaryBackground, borderRadius: 16, border: `1px solid ${accent}`, padding: 12 }}>
              <div className="flex flex-col" style={{ gap: 10 }}>
                <StepHeader number={step3Number} color={accent} label={t('Télécharger le fichier du Jeu')} />
                <BigButton
                  label={t('Telecharger le jeu')} color={btnColor}
                  onClick={() => handleDownload({ key: 'game', url: game.gameFile, countGame: true })}
                />
              </div>
            </div>

            {/* ÉTAPE 4 — tutoriel Android */}
            <div className="w-full" style={{ background: theme.colors.secondaryBackground, borderRadius: 16, border: `1px solid ${accent}`, padding: 12 }}>
              <div className="flex flex-col" style={{ gap: 10 }}>
                <StepHeader number={step4Number} color={accent} label={t('Suivrez le tutoriel si-dessous')} />

                {hasAndroidTuto ? (
                  <div style={{ background: btnColor, borderRadius: 12, padding: 8 }}>
                    <div className="flex flex-col" style={{ gap: 5 }}>
                      <div className="flex items-center justify-center p-[5px]" style={{ gap: 7 }}>
                        <MIcon name="android" size={23} color="#FFF" />
                        <span className="text-[16px] font-semibold" style={{ color: '#FFF' }}>{t('Tutoriel Android')}</span>
                      </div>
                      {androidYoutube ? (
                        <YoutubePlayer url={androidYoutube} />
                      ) : (
                        <video src={androidVideo} controls playsInline style={{ width: '100%', borderRadius: 12 }} />
                      )}
                    </div>
                  </div>
                ) : (
                  /* Aucun tutoriel Android → encadré d'avertissement */
                  <div className="w-full flex flex-col items-center justify-center"
                    style={{ height: 194, background: theme.colors.accent4, borderRadius: 12, border: '1px solid #FF0000', gap: 5 }}>
                    <MIcon name="warning" size={30} color="#FF0000" />
                    <p className="text-[16px] font-semibold" style={{ color: '#F94545' }}>{t('Tutoriel en cours de creation....')}</p>
                    <motion.button whileTap={{ scale: 0.97 }}
                      onClick={async () => {
                        const needsAd = level === 0 || level === 1 || level === 4
                        if (needsAd) await showUnityInterstitial(level)
                        openURL('https://www.youtube.com/@kiddo_gamplay')
                      }}
                      className="flex items-center p-[10px]"
                      style={{ background: '#FF0000', borderRadius: 12, gap: 5 }}>
                      <FaBrand name="youtube" size={30} color="#F94545" />
                      <span className="text-[16px] font-semibold" style={{ color: '#FFF' }}>{t("S'abonner pour être notifié")}</span>
                    </motion.button>
                  </div>
                )}
              </div>
            </div>

            {/* Encadré d'information */}
            <div className="w-full flex items-center p-[5px]"
              style={{ height: 80, background: theme.colors.secondaryBackground, borderRadius: 21, border: '1px solid #E59100', gap: 5 }}>
              <MIcon name="report" size={26} color="#E59100" />
              <p className="flex-1 text-[14px] font-bold" style={{ color: '#E59100' }}>
                {t('Suivez attentivement toutes les étapes')}
              </p>
            </div>
          </div>

          {/* Bannière pub 320×50 (niveaux non premium) */}
          {level !== 3 && level !== 5 && role !== 'Admis' && (
            <div className="flex items-center justify-center self-center"
              style={{ width: 320, height: 50, borderRadius: 8, background: 'rgba(0,0,0,.06)', border: '1px dashed rgba(0,0,0,.18)' }}>
              <span className="text-[11px]" style={{ color: theme.colors.secondaryText }}>UnityBannerAdWidget 320×50 → emplacement Monetag</span>
            </div>
          )}
        </div>
      </div>

      {/* DailyDownloadWidget — en attente du code du widget */}
      <AnimatePresence>
        {limitPopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-[60] flex items-center justify-center p-6 bg-black/60" onClick={() => setLimitPopup(false)}>
            <motion.div initial={{ scale: 0.9, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="w-full bg-white rounded-[24px] p-6 text-center" onClick={(e) => e.stopPropagation()}>
              <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{ background: 'rgba(255,89,100,.12)' }}>
                <MIcon name="timer" size={30} color={theme.colors.error} />
              </div>
              <h3 className="mt-4 text-[19px] font-extrabold" style={{ fontFamily: theme.fonts.montserrat }}>{t('Limite atteinte')}</h3>
              <p className="mt-2 text-[14px]" style={{ color: theme.colors.secondaryText }}>
                {t('Tu as atteint')} <b>{dailyLimitFor(level)}</b> {t('téléchargements aujourd’hui')} ({t('niveau')} {level}).<br />
                {t('Monte de niveau pour en débloquer plus.')}
              </p>
              <p className="mt-3 text-[12px]" style={{ color: theme.colors.secondaryText }}>→ Envoie-moi <b>daily_download_widget</b> pour la version exacte.</p>
              <button onClick={() => setLimitPopup(false)} className="mt-5 w-full h-[44px] rounded-xl text-white font-bold" style={{ background: theme.colors.primary }}>{t('Compris')}</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Sous-composants ────────────────────────────────────────────
function StepHeader({ number, color, label }) {
  return (
    <div className="flex items-center" style={{ gap: 5 }}>
      <span className="flex items-center justify-center shrink-0"
        style={{ width: 30, height: 30, borderRadius: '50%', background: color }}>
        <span style={{ fontSize: 18, fontWeight: 700, color: '#000' }}>{number}</span>
      </span>
      <span className="text-[16px]" style={{ fontFamily: theme.fonts.roboto, fontWeight: 500, color: theme.colors.primaryText }}>{label}</span>
    </div>
  )
}

function BigButton({ label, color, onClick }) {
  return (
    <motion.button whileTap={{ scale: 0.98 }} onClick={onClick}
      className="w-full flex items-center justify-center"
      style={{ height: 50, padding: '0 16px', borderRadius: 12, background: color, color: '#FFF', fontWeight: 600 }}>
      {label}
    </motion.button>
  )
}

function YoutubePlayer({ url }) {
  const id = (url || '').match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1]
  if (!id) return null
  return (
    <div className="overflow-hidden" style={{ borderRadius: 12, height: 225, background: '#000' }}>
      <iframe
        title={t('Tutoriel Android')} width="100%" height="225" frameBorder="0" allowFullScreen
        src={`https://www.youtube.com/embed/${id}?controls=1&rel=0`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        style={{ border: 0 }}
      />
    </div>
  )
}
