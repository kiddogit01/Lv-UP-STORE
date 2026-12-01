import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import NotificationCheckIn from './NotificationCheckIn.jsx'
import {
  kiddoNotifications, lvupNotifications, ceNotifications, voteRecord,
  formatHm, formatCompact, truncate } from '../data/notificationsData.js'
import { markNotificationsRead } from '../models/HeaderModel.js'
import { currentUser } from '../data/userData.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

// ═══════════════════════════════════════════════════════════════
//  NotificationWidget — route /notifications
//  4 sections : Message de Kiddo (K) · Message de GAME Lv-UP (Lv)
//               Événements et Compétitions (CE) · Sondage/Votes
//  À l'ouverture : actions.markNotificationsRead()
// ═══════════════════════════════════════════════════════════════

const openURL = (url) => { if (url) window.open(url, '_blank', 'noopener,noreferrer') }
const REQUIRED_LEVEL = 2

export default function NotificationPage({ onBack, onShowSnack }) {
  // __model (notification_model.dart pas encore reçu → état local)
  const [selectedOption, setSelectedOption] = useState(null)
  const [vote, setVote] = useState(voteRecord)
  const [voted, setVoted] = useState(false)

  const level = currentUser.subcriptionLevel ?? 0

  // On page load action : markNotificationsRead()
  useEffect(() => { markNotificationsRead() }, [])

  const votedThisOption = voted

  const handleVote = () => {
    if (voted) {
      onShowSnack(t('Tu as déjà voté reviens après pour les résultats !'), theme.colors.info, 4000)
      return
    }
    const idx = vote.options.indexOf(selectedOption)
    if (idx < 0) return
    const votes = vote.votes.map((v, i) => (i === idx ? v + 1 : v))
    setVote({ ...vote, votes, totalVotes: vote.totalVotes + 1, votedUsers: [...vote.votedUsers, 'user'] })
    setVoted(true)
    setSelectedOption(null)
    onShowSnack(t('Vote enregistré 🗳✅️ — Merci pour ta participation.'), theme.colors.success, 3000)
  }

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: theme.colors.primaryBackground }}>
      {/* ═══ AppBar ═══ */}
      <header
        className="shrink-0 flex items-center px-4"
        style={{ height: 70, background: theme.colors.primary, boxShadow: '0 2px 4px rgba(0,0,0,.25)' }}
      >
        <motion.button
          whileTap={{ scale: 0.9 }} onClick={onBack}
          className="flex items-center justify-center shrink-0"
          style={{ width: 40, height: 40, borderRadius: 8, background: theme.colors.primaryBackground, marginRight: 12 }}
        >
          <MIcon name="arrow_back" variant="rounded" size={25} color={theme.colors.primaryText} />
        </motion.button>
        <div className="flex-1" style={{ marginLeft: 5 }}>
          <span
            className="font-bold text-[26px]"
            style={{ fontFamily: theme.fonts.openSans, color: theme.colors.primaryText }}
          >
            {t('Notifications')}
          </span>
        </div>
      </header>

      {/* ═══ Body ═══ */}
      <div
        className="flex-1 overflow-y-auto no-scrollbar"
        style={{ background: `linear-gradient(to bottom, ${theme.colors.primary} 0%, ${theme.colors.primaryBackground} 100%)` }}
      >
        <div className="px-3 pt-4 pb-1">
          <div className="rounded-2xl border p-4" style={{ background: theme.colors.secondaryBackground, borderColor: `${theme.colors.primary}55` }}>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full" style={{ background: `${theme.colors.primary}22` }}>
                <MIcon name="notifications_active" size={24} color={theme.colors.primary} />
              </div>
              <div className="min-w-0">
                <h2 className="text-[18px] font-bold" style={{ color: theme.colors.primaryText }}>{t('Ton fil de notifications')}</h2>
                <p className="mt-0.5 text-[13px]" style={{ color: theme.colors.secondaryText }}>{t('Actualités, événements et votes de la communauté')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ───────── 1. Message de Kiddo ───────── */}
        <SectionHeader title="Message de Kiddo" icon="campaign" />
        <SectionBody emptyLabel="Reviens plus tard">
          {kiddoNotifications.map((n) => (
            <KiddoCard key={n.reference} n={n} />
          ))}
        </SectionBody>

        {/* ───────── 2. Message de GAME Lv-UP ───────── */}
        <SectionHeader title="Message de GAME Lv-UP" icon="verified" />
        <SectionBody emptyLabel="Reviens plus tard">
          {lvupNotifications.map((n) => (
            <LvupCard key={n.reference} n={n} onShowSnack={onShowSnack} />
          ))}
        </SectionBody>

        {/* ───────── 3. Événements et Compétitions ───────── */}
        <SectionHeader title="Événements et Compétitions" icon="emoji_events" />
        <SectionBody emptyLabel={level >= REQUIRED_LEVEL ? 'Reviens plus tard' : 'Niveau 2 requis'}>
          {level >= REQUIRED_LEVEL && ceNotifications.map((n) => <CECard key={n.reference} n={n} />)}
        </SectionBody>

        {/* ───────── 4. Sondage / Votes ───────── */}
        <SectionHeader title="Sondage/Votes" icon="how_to_vote" />
        <SectionBody emptyLabel={level >= REQUIRED_LEVEL ? 'Reviens plus tard' : 'Niveau 2 requis'}>
          {level >= REQUIRED_LEVEL && (
            <VoteCard
              vote={vote}
              selectedOption={selectedOption}
              setSelectedOption={setSelectedOption}
              onVote={handleVote}
              alreadyVoted={votedThisOption}
            />
          )}
        </SectionBody>

        {/* ───────── Footer ───────── */}
        <div className="flex justify-center px-3 pb-3">
          <span
            className="text-center text-[14px]"
            style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}
          >
            Lv-UP STORE - GAME Lv-UP  ©2026
          </span>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
//  Sous-composants
// ═══════════════════════════════════════════════════════════════

/** Bandeau de section : secondaryBackground, texte Rubik w800 20 */
function SectionHeader({ title, icon }) {
  return (
    <div className="flex items-center gap-2 px-4 pt-5 pb-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl" style={{ background: `${theme.colors.primary}22` }}>
        <MIcon name={icon} size={19} color={theme.colors.primary} />
      </span>
      <h3 className="min-w-0 text-[16px] font-extrabold" style={{ fontFamily: theme.fonts.rubik, color: theme.colors.primaryText }}>
        {t(title)}
      </h3>
      <span className="ml-auto h-px flex-1" style={{ background: `${theme.colors.secondaryText}44` }} />
    </div>
  )
}

/**
 * Corps de section : en Dart, le bloc « vide » (verre flouté + cloche + texte)
 * est TOUJOURS dessiné, et la liste vient par-dessus (Stack).
 */
function SectionBody({ emptyLabel, children }) {
  const items = (Array.isArray(children) ? children : [children]).filter(Boolean)
  if (items.length === 0) {
    return (
      <div className="mx-3 flex min-h-[88px] items-center gap-3 rounded-2xl border px-4 py-3" style={{ background: theme.colors.secondaryBackground, borderColor: `${theme.colors.secondaryText}33` }}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ background: `${theme.colors.secondaryText}18` }}>
          <MIcon name="notifications_none" size={21} color={theme.colors.secondaryText} />
        </span>
        <span className="text-[14px] font-medium" style={{ color: theme.colors.secondaryText }}>{t(emptyLabel)}</span>
      </div>
    )
  }
  return <div className="flex flex-col gap-3 px-3">{items}</div>
}

/** Avatar rond (Card radius 50, padding 2) */
function CircleAvatar({ color, src }) {
  return (
    <div
      className="shrink-0"
      style={{ width: 46, height: 46, borderRadius: '50%', background: color, padding: 2 }}
    >
      <div className="w-full h-full rounded-full overflow-hidden">
        <img src={src} alt="" className="w-full h-full object-cover" />
      </div>
    </div>
  )
}

function VerifiedName({ name }) {
  return (
    <div className="flex items-center pt-[2px]" style={{ gap: 5 }}>
      <span className="text-[18px] font-bold" style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}>
        {name}
      </span>
      <MIcon name="verified" size={20} color={theme.colors.primary} />
    </div>
  )
}

function TimeRow({ date, top = 15 }) {
  return (
    <div className="flex justify-end" style={{ paddingTop: top }}>
      <span className="text-[12px]" style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}>
        {formatHm(date)}
      </span>
    </div>
  )
}

function ContentMedia({ n }) {
  return (
    <>
      {n.contentImage && (
        <div className="pt-[10px]">
          <div style={{ borderRadius: 8, overflow: 'hidden' }}>
            <img src={n.contentImage} alt="" className="w-full object-cover" style={{ borderRadius: 8 }} />
          </div>
        </div>
      )}
      {n.contentVideo && (
        <div className="pt-[10px]">
          <video src={n.contentVideo} controls className="w-full" style={{ borderRadius: 8 }} />
        </div>
      )}
      {n.contentAudio && <AudioPlayerMock src={n.contentAudio} />}
    </>
  )
}

/** FlutterFlowAudioPlayer simplifié (titre « Vocal », bouton play secondaire) */
function AudioPlayerMock({ src }) {
  return (
    <div
      className="mt-[10px] flex items-center px-3 py-2"
      style={{ background: theme.colors.secondaryBackground, borderRadius: 12, boxShadow: '0 0 4px rgba(0,0,0,.15)' }}
    >
      <button
        className="shrink-0 flex items-center justify-center rounded-full"
        style={{ width: 32, height: 32, background: theme.colors.secondary }}
        onClick={(e) => {
          const a = e.currentTarget.parentElement.querySelector('audio')
          if (a) {
            if (a.paused) void a.play()
            else a.pause()
          }
        }}
      >
        <MIcon name="play_arrow" size={20} color="#FFF" />
      </button>
      <div className="flex-1 px-3 min-w-0">
        <p className="text-[14px] font-semibold truncate" style={{ color: theme.colors.primaryText }}>{t('Vocal')}</p>
        <div className="mt-1 h-[4px] w-full rounded-full" style={{ background: theme.colors.alternate }}>
          <div className="h-full w-0 rounded-full" style={{ background: theme.colors.primary }} />
        </div>
      </div>
      <audio src={src} preload="none" className="hidden" />
    </div>
  )
}

/**
 * Bordure « LIVE » : anneau dégradé qui tourne en continu + halo qui respire
 * (effet « profil en direct » façon TikTok). Remplace le Border 5px #F92222.
 */
function LiveFrame({ children }) {
  return (
    <div className="live-frame">
      <div className="live-frame__spin" aria-hidden="true" />
      <div className="live-frame__inner">
        <div style={{ background: theme.colors.secondaryBackground, padding: 7 }}>
          {children}
        </div>
      </div>
    </div>
  )
}

/** Carte Kiddo (catégorie K) — anneau LIVE animé si streaming */
function KiddoCard({ n }) {
  const streaming = n.streaming === true

  const body = (
    <>
        <div className="flex items-start" style={{ gap: 5 }}>
          <CircleAvatar color="#C900FF" src="/assets/images/kiddo_avatar.jpg" />
          <VerifiedName name="キKiddoシ" />
        </div>

        <ContentMedia n={n} />

        <p
          className="text-[16px]"
          style={{ fontFamily: theme.fonts.notoSansJp, color: theme.colors.primaryText, paddingTop: 5 }}
        >
          {t(n.contentText || 'Yo, Bienvenu')}
        </p>

        {(n.link || streaming) && (
          <div className="pt-[5px]">
            <button
              onClick={() => openURL(n.link)}
              className="w-full flex items-center justify-center text-white text-[16px]"
              style={{
                height: 40, borderRadius: 7,
                background: streaming ? '#F92222' : theme.colors.primary,
                fontFamily: theme.fonts.openSans, fontWeight: 600,
              }}
            >
              {streaming ? 'Live' : t('Accéder')}
            </button>
          </div>
        )}

        <TimeRow date={n.createdAd} />
    </>
  )

  // Le Flutter superpose le check-in au coin supérieur droit du Stack.
  const checkInOverlay = (
    <div className="pointer-events-auto absolute right-0 top-0 z-20">
      <NotificationCheckIn notification={n} />
    </div>
  )

  // En live → cadre animé ; sinon → carte simple (secondaryBackground r12).
  if (streaming) {
    return (
      <div className="relative">
        <LiveFrame>{body}</LiveFrame>
        {checkInOverlay}
      </div>
    )
  }

  return (
    <div className="relative">
      <div
        style={{
          background: theme.colors.secondaryBackground,
          borderRadius: 12,
          padding: 7,
        }}
      >
        {body}
      </div>
      {checkInOverlay}
    </div>
  )
}

/** Carte GAME Lv-UP (catégorie Lv) — bordure primary 1px, lien copiable */
function LvupCard({ n, onShowSnack }) {
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(n.link) } catch { /* ignore */ }
    onShowSnack(t('Lien Copier'), theme.colors.success, 3000)
  }
  return (
    <div
      style={{
        position: 'relative',
        background: theme.colors.secondaryBackground,
        borderRadius: 12,
        border: `1px solid ${theme.colors.primary}`,
        padding: 7,
      }}
    >
      <div className="flex items-start" style={{ gap: 5 }}>
        <CircleAvatar color={theme.colors.primaryText} src="/assets/images/Lv-UP_STORE.png" />
        <VerifiedName name="GAME Lv-UP" />
      </div>
      <div className="pointer-events-auto absolute right-0 top-0 z-20">
        <NotificationCheckIn notification={n} />
      </div>

      <ContentMedia n={n} />

      <p
        className="text-[16px]"
        style={{ fontFamily: theme.fonts.notoSansJp, color: theme.colors.primaryText, paddingTop: 5 }}
      >
        {t(n.contentText || 'Bonsoir chers utilisateurs')}
      </p>

      {n.link && (
        <div style={{ paddingTop: 5, paddingBottom: 2 }}>
          <button
            onClick={() => openURL(n.link)}
            onContextMenu={(e) => { e.preventDefault(); copyLink() }}
            className="block w-full text-[16px] text-center"
            title="Clic : ouvrir · Clic droit (appui long) : copier"
            style={{ fontFamily: theme.fonts.robotoNative, color: theme.colors.secondary, textAlign: 'center' }}
          >
            {truncate(n.link, 25)}
          </button>
        </div>
      )}

      <TimeRow date={n.createdAd} />
    </div>
  )
}

/** Carte Événement / Compétition (catégorie CE) */
function CECard({ n }) {
  return (
    <div>
      <button
        onClick={() => openURL(n.link)}
        className="w-full text-left"
        style={{
          background: theme.colors.secondaryBackground,
          borderRadius: 12,
          border: `1px solid ${theme.colors.primary}`,
          padding: 7,
        }}
      >
        <div style={{ borderRadius: 8, overflow: 'hidden' }}>
          <img src={n.contentImage} alt="" className="w-full object-cover" style={{ height: 160, borderRadius: 8 }} />
        </div>
        <p
          className="pt-[10px] text-center text-[18px] font-bold"
          style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}
        >
          {t(n.titre || 'Competition/Evenement')}
        </p>
        <p
          className="text-[16px]"
          style={{ fontFamily: theme.fonts.notoSansJp, color: theme.colors.primaryText, paddingTop: 5 }}
        >
          {t(n.contentText || 'ligue en ligne')}
        </p>
        <TimeRow date={n.createdAd} />
      </button>
    </div>
  )
}

/** Carte Sondage / Votes */
function VoteCard({ vote, selectedOption, setSelectedOption, onVote, alreadyVoted }) {
  const percent = (i) => (vote.totalVotes === 0 ? 0 : vote.votes[i] / vote.totalVotes)

  return (
    <div
      style={{
        background: theme.colors.secondaryBackground,
        borderRadius: 12,
        border: `1px solid ${theme.colors.primary}`,
        padding: 7,
      }}
    >
      <p
        className="pt-[10px] text-center text-[18px] font-bold"
        style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}
      >
        {t(vote.questions)}
      </p>

      <div className="flex items-center pt-[5px]" style={{ gap: 2 }}>
        <MIcon name="check_circle" size={16} color={theme.colors.secondaryText} />
        <span className="text-[14px]" style={{ fontFamily: theme.fonts.notoSansJp, color: theme.colors.secondaryText }}>
          {t('Sélection une option')}
        </span>
      </div>

      {/* Radios (gauche) + barres de résultat (droite) */}
      <div className="flex" style={{ gap: 10, paddingTop: 10 }}>
        <div className="shrink-0 flex flex-col">
          {vote.options.map((opt) => {
            const active = selectedOption === opt
            return (
              <button
                key={opt}
                disabled={alreadyVoted}
                onClick={() => !alreadyVoted && setSelectedOption(opt)}
                className="flex items-center text-left"
                style={{ height: 32, gap: 6 }}
              >
                <span
                  className="flex items-center justify-center shrink-0"
                  style={{
                    width: 18, height: 18, borderRadius: '50%',
                    border: `2px solid ${active ? theme.colors.secondary : theme.colors.secondaryText}`,
                  }}
                >
                  {active && (
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: theme.colors.secondary }} />
                  )}
                </span>
                <span
                  className="text-[13px]"
                  style={{
                    fontFamily: theme.fonts.secondary,
                    color: active ? theme.colors.primaryText : theme.colors.secondaryText,
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {opt}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex-1 flex flex-col" style={{ gap: 20, paddingTop: 12 }}>
          {vote.options.map((opt, i) => (
            <div
              key={opt}
              className="relative w-full"
              style={{ height: 12, borderRadius: 12, background: theme.colors.primaryBackground }}
            >
              <motion.div
                initial={false}
                animate={{ width: `${percent(i) * 100}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ height: 12, borderRadius: 12, background: theme.colors.secondary }}
              />
              <span
                className="absolute inset-0 flex items-center justify-center text-[10px]"
                style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}
              >
                {vote.votes[i]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Total des votes */}
      <div className="flex items-center justify-center" style={{ gap: 3, paddingTop: 5 }}>
        <span
          className="text-[14px] font-medium"
          style={{ fontFamily: theme.fonts.secondary, color: theme.colors.secondary }}
        >
          {formatCompact(vote.totalVotes)}
        </span>
        <span className="text-[12px]" style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}>
          {t('Votes')}
        </span>
      </div>

      {/* Annuler / Voter — affichés seulement si une option est choisie */}
      {selectedOption !== null && selectedOption !== '' && (
        <div className="flex items-center justify-center" style={{ gap: 10, paddingTop: 30, paddingLeft: 12, paddingRight: 12 }}>
          <button
            onClick={() => setSelectedOption(null)}
            className="flex items-center justify-center text-[18px] font-medium"
            style={{
              width: 140, height: 40, borderRadius: 12,
              background: theme.colors.secondaryBackground,
              border: `1px solid ${theme.colors.primary}`,
              color: theme.colors.primaryText,
              fontFamily: theme.fonts.secondary,
            }}
          >
            {t('Annuler')}
          </button>
          <button
            onClick={onVote}
            className="flex items-center justify-center text-[18px] font-medium"
            style={{
              width: 140, height: 40, borderRadius: 12,
              background: theme.colors.secondary, color: '#FFF',
              fontFamily: theme.fonts.secondary, gap: 2,
            }}
          >
            <MIcon name="how_to_vote" size={24} color="#000" />
            {t('Voter')}
          </button>
        </div>
      )}

      <TimeRow date={vote.createdAd} />
    </div>
  )
}
