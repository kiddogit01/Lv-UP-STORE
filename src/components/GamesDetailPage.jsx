import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { appBarColor, downloadButtonColor, collectionLabel } from '../data/collectionColors.js'
import { commentsForGame, formatTimeAgo, formatCompact } from '../data/commentsData.js'
import { currentUser } from '../data/userData.js'
import { useGamesDetailModel } from '../models/GamesDetailModel.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

// ═══════════════════════════════════════════════════════════════
//  GamesDetailWidget (/gamesDetail?gameRef=…)
//  AppBar couleur = collection, toolbarHeight 70, elevation 2
//  Corps : dégradé [couleurCollection, primaryBackground], padding 12,
//  enfants séparés par 16px.
// ═══════════════════════════════════════════════════════════════

const fs = (ms) => ({ flexShrink: 0, ...ms })

export default function GamesDetailPage({ game, onBack, onShowSnack, onOpenDownload }) {
  // GamesDetailModel (games_detail_model.dart) : bool? showRewarded
  const model = useGamesDetailModel()
  const [commentsOpen, setCommentsOpen] = useState(false)    // GamesCommentWidget
  const [phoneOpen, setPhoneOpen] = useState(false)          // GamesCompatiblePhoneWidget
  const [level1Popup, setLevel1Popup] = useState(false)      // PopUpGamesLevel1Widget

  const u = currentUser
  const level = u.subcriptionLevel ?? 0
  const role = u.subscriptionRole ?? ''
  const comments = commentsForGame(game.reference)

  const accent = appBarColor(game.gameCollection)

  // ── Bouton Télécharger (branchement exact du Dart) ──
  const handleDownload = async () => {
    const rewardedPath =
      (level === 0 && role === 'Noob') ||
      (level === 1 && role === 'Pro') ||
      (level === 4 && role === 'Idole' && u.isVerified === true)

    const premiumPath = (level === 3 && role === 'Maître') || (level === 5 && role === 'Admis')

    // Pub récompensée : on l'appelle toujours, mais le refus n'est plus bloquant
    // (logique d'accès refusé à ré-implémenter proprement plus tard).
    if (rewardedPath) {
      await model.requestRewardedAd()   // _model.showRewarded = await actions.showUnityRewarded();
    }
    onOpenDownload()
  }

  // ── Smartphone compatible : niveau ≥ 1 ──
  const handlePhone = () => {
    if (level >= 1) setPhoneOpen(true)
    else {
      onShowSnack(t('Accès refusé, Niveau 1 requis !'), theme.colors.error, 2000)
      setLevel1Popup(true)
      // actions.localNotifications('APPAREIL COMPATIBLE 📱', '… accessible à partir du Niveau 1 (Pro)')
    }
  }

  const videoId = (game.videoGamplay || '').match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1]

  return (
    <div className="absolute inset-0 z-40 flex flex-col" style={{ background: theme.colors.primaryBackground }}>
      {/* ─── AppBar ─── */}
      <header
        className="shrink-0 flex items-center px-4"
        style={{ height: 70, background: accent, boxShadow: '0 2px 4px rgba(0,0,0,.25)' }}
      >
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          className="flex items-center justify-center"
          style={{ width: 40, height: 40, borderRadius: 8, background: theme.colors.primaryBackground, marginRight: 10 }}
        >
          <MIcon name="arrow_back" variant="rounded" size={25} color={theme.colors.primaryText} />
        </motion.button>
      </header>

      {/* ─── Corps ─── */}
      <div
        className="flex-1 overflow-y-auto no-scrollbar"
        style={{ background: `linear-gradient(to bottom, ${accent} 0%, ${theme.colors.primaryBackground} 100%)` }}
      >
        <div className="p-3 flex flex-col items-center" style={{ gap: 16 }}>

          {/* 1. Cover 150×210 + infos ─── */}
          <div className="w-full flex items-center" style={{ height: 200, gap: 10 }}>
            <div
              className="flex items-center justify-center"
              style={{ width: 150, height: 210, background: theme.colors.secondaryBackground, borderRadius: 12, padding: 5, ...fs({}) }}
            >
              <img
                src={game.gameCover} alt={game.gameName}
                className="w-full h-full object-cover" style={{ borderRadius: 8 }}
              />
            </div>

            <div className="flex-1 flex flex-col justify-between min-w-0 h-full py-1">
              <div>
                <p className="font-bold text-[16px] leading-tight" style={{ fontFamily: theme.fonts.montserrat, color: '#FFFFFF' }}>
                  {game.gameName}
                </p>
                <p className="font-semibold" style={{ color: 'rgba(255,254,254,0.6)' }}>{t(game.categorie)}</p>
              </div>

              <div className="flex items-center" style={{ gap: 12 }}>
                <div className="flex items-center" style={{ gap: 2 }}>
                  <span style={{ color: theme.colors.primaryText }}>{formatCompact(game.downloadCount)}</span>
                  <MIcon name="download" variant="sharp" size={20} color={theme.colors.primaryText} />
                </div>
                <span className="font-bold text-[13px]" style={{ color: theme.colors.primaryText }}>
                  {collectionLabel(game.gameCollection)}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Bouton Télécharger ─── */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleDownload}
            className="w-full flex items-center justify-center"
            style={{
              height: 50, padding: '0 16px', borderRadius: 8,
              background: downloadButtonColor(game.gameCollection),
              color: '#111827', fontWeight: 600,
            }}
          >{t('Télécharger')}</motion.button>

          {/* 3. Carrousel vidéo + captures (330×190, gap 20) ─── */}
          <div className="w-full flex overflow-x-auto no-scrollbar" style={{ gap: 20 }}>
            {videoId && (
              <div className="shrink-0 overflow-hidden" style={{ width: 330, height: 190, borderRadius: 12, background: '#000' }}>
                <iframe
                  width="330" height="190"
                  src={`https://www.youtube.com/embed/${videoId}?controls=1&loop=1&playlist=${videoId}&rel=0`}
                  title={game.gameName}
                  frameBorder="0" allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  style={{ border: 0 }}
                />
              </div>
            )}
            {[game.screenshot1, game.screenshot2, game.screenshot3].map((src, i) => (
              <div key={i} className="shrink-0 overflow-hidden" style={{ width: 330, height: 190, borderRadius: 12, background: 'rgba(0,0,0,.06)' }}>
                <img src={src} alt={`capture ${i + 1}`} className="w-full h-full object-contain" />
              </div>
            ))}
          </div>

          {/* 4. Description ─── */}
          <p className="w-full" style={{ fontFamily: theme.fonts.roboto, fontWeight: 500, color: theme.colors.primaryText }}>
            {t(game.description)}
          </p>

          {/* 5. Notes et avis (230px) ─── */}
          <div className="w-full" style={{ height: 230, background: theme.colors.secondaryBackground, borderRadius: 12, padding: 5 }}>
            <div className="flex flex-col h-full" style={{ gap: 5 }}>
              {/* en-tête */}
              <div className="flex items-center justify-between px-[5px]">
                <span className="font-semibold text-[18px]" style={{ fontFamily: "'Noto Sans JP', sans-serif", color: theme.colors.primaryText }}>
                  {t('Notes et avis')}
                </span>

                {/* LinearPercentIndicator : 120px, 10px de haut, jaune */}
                <div style={{ width: 120, height: 10, borderRadius: 12, background: 'rgba(230,230,230,.8)', overflow: 'hidden' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((comments.length / 100) * 100, 100)}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full"
                    style={{ background: '#FFCC00', borderRadius: 12, minWidth: comments.length ? 6 : 0 }}
                  />
                </div>

                <span className="font-medium" style={{ color: theme.colors.primaryText }}>{formatCompact(comments.length)}</span>

                <button
                  onClick={() => setCommentsOpen(true)}
                  className="flex items-center justify-center"
                  style={{ width: 40, height: 40, borderRadius: 8, background: theme.colors.primaryBackground }}
                >
                  <MIcon name="arrow_forward" size={30} color={theme.colors.primaryText} />
                </button>
              </div>

              {/* 3 derniers commentaires (largeur 90 % de l'écran, 170px) */}
              <div className="flex overflow-x-auto no-scrollbar" style={{ gap: 10 }}>
                {comments.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    className="shrink-0 flex flex-col justify-between"
                    style={{ width: '90%', height: 170, background: theme.colors.primaryBackground, borderRadius: 12, padding: 5 }}
                  >
                    <div className="flex items-start" style={{ gap: 5 }}>
                      <div style={{ padding: 2, borderRadius: '50%', background: theme.colors.secondaryBackground }}>
                        <img src={c.commentUser.photoUrl} alt="" className="object-cover" style={{ width: 40, height: 40, borderRadius: '50%' }} />
                      </div>
                      <span className="pt-[5px] font-medium text-[16px] truncate" style={{ color: theme.colors.primaryText }}>
                        {(c.commentUser.displayName || 'Gamer Lv').slice(0, 12)}
                        {(c.commentUser.displayName || '').length > 12 ? '…' : ''}
                      </span>
                      {((c.commentUser.isVerified && c.commentUser.subcriptionLevel === 4 && c.commentUser.subscriptionRole === 'Idole') ||
                        (c.commentUser.subcriptionLevel === 5 && c.commentUser.subscriptionRole === 'Admis')) && (
                        <span className="pt-[5px]"><MIcon name="verified" size={20} color={theme.colors.primary} /></span>
                      )}
                    </div>

                    <p className="line-clamp-3" style={{ fontFamily: "'Noto Sans JP', sans-serif", fontSize: 14, color: theme.colors.primaryText }}>
                      {t(c.commentText)}
                    </p>

                    <div className="flex justify-end p-[3px]">
                      <span className="text-[12px]" style={{ color: theme.colors.secondaryText }}>{formatTimeAgo(c.createdTime)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 6. Smartphone Compatible ─── */}
          <button
            onClick={handlePhone}
            className="w-full flex items-center text-left"
            style={{ background: theme.colors.secondaryBackground, borderRadius: 8, padding: '10px 12px' }}
          >
            <div className="flex-1 min-w-0">
              <p className="text-[17px]" style={{ color: theme.colors.primaryText }}>{t('Smartphone Compatible')}</p>
              <p className="text-[12px]" style={{ color: theme.colors.secondaryText }}>
                {t('Vérifier si ton appareil est dans la liste')}
              </p>
            </div>
            <MIcon name="arrow_forward_ios" variant="rounded" size={24} color={theme.colors.secondaryText} />
          </button>

          {/* 7. Bannière pub (si ni niveau 3, ni 5, ni Admis) ─── */}
          {level !== 3 && level !== 5 && role !== 'Admis' && (
            <div
              className="flex items-center justify-center"
              style={{ width: 320, height: 50, borderRadius: 8, background: 'rgba(0,0,0,.06)', border: '1px dashed rgba(0,0,0,.18)' }}
            >
              <span className="text-[11px]" style={{ color: theme.colors.secondaryText }}>
                UnityBannerAdWidget 320×50 → emplacement Monetag
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ═══ Bottom sheets / dialogs (placeholders à remplacer) ═══ */}
      <Sheet open={commentsOpen} onClose={() => setCommentsOpen(false)} title="GamesCommentWidget" subtitle={`gameRef: '${game.reference}'`} />
      <Sheet open={phoneOpen} onClose={() => setPhoneOpen(false)} title="GamesCompatiblePhoneWidget" subtitle={`gameRef: '${game.reference}'`} />

      <AnimatePresence>
        {level1Popup && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/60"
            onClick={() => setLevel1Popup(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="w-full bg-white rounded-[24px] p-6 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{ background: 'rgba(255,89,100,.12)' }}>
                <MIcon name="lock" size={30} color={theme.colors.error} />
              </div>
              <h3 className="mt-4 text-[19px] font-extrabold" style={{ fontFamily: theme.fonts.montserrat }}>Niveau 1 requis</h3>
              <p className="mt-2 text-[14px]" style={{ color: theme.colors.secondaryText }}>
                La liste des smartphones compatibles est accessible à partir du <b>Niveau 1 (Pro)</b>.
              </p>
              <p className="mt-3 text-[12px]" style={{ color: theme.colors.secondaryText }}>
                → Envoie-moi <b>pop_up_games_level1_widget</b> pour la version exacte.
              </p>
              <button onClick={() => setLevel1Popup(false)} className="mt-5 w-full h-[44px] rounded-xl text-white font-bold" style={{ background: theme.colors.primary }}>
                Compris
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Sheet({ open, onClose, title, subtitle, note }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 bg-black/50 flex items-end"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="w-full bg-white rounded-t-[28px] p-6 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-gray-200 rounded-full mx-auto mb-5" />
            <h3 className="text-[18px] font-extrabold" style={{ fontFamily: theme.fonts.montserrat }}>{title}</h3>
            <p className="mt-1 text-[13px] text-gray-500">{subtitle}</p>
            <p className="mt-3 text-[14px] text-gray-600 leading-relaxed">
              {note || 'Envoie-moi le code de ce composant et je le reproduis ici, branché sur ce `gameRef`.'}
            </p>
            <button onClick={onClose} className="mt-5 w-full h-[48px] rounded-xl text-white font-bold" style={{ background: theme.colors.primary }}>
              Fermer
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
