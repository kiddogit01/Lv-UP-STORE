// ═══════════════════════════════════════════════════════════════
//  DeviceInfoWidget — route /device-info   (« gadget_device_info »)
//
//  Reprise du widget Dart :
//   • AppBar primary, 70, elevation 2, bouton retour 40×40 r8
//   • Body : dégradé primary → primaryBackground, PageView horizontal
//   • Page 1 : CPU / GPU+Android / Appareil / Mémoire / Écran / Benchmark
//   • Page 2 : Classement global (top 50) + Classement de mon niveau
//   • SmoothPageIndicator en bas (8 px, accent1 → primary)
//
//  Ce qui a été amélioré (à la demande) :
//   • détection réelle du matériel (User-Agent Client Hints, WebGL,
//     deviceMemory, storage.estimate, rAF, batterie, réseau) au lieu
//     de champs venant du natif — voir utils/deviceDetection.js
//   • nom commercial du téléphone déduit du code modèle
//     (« SM-G991B » → « Galaxy S21 5G ») + SoC déduit du GPU
//   • benchmark multi-phases (ALU, FPU, RAM, hash, GPU WebGL, fps)
//     avec barre de progression et détection du throttling
//   • carte « Détection » qui dit ce qui est mesuré ou estimé
// ═══════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from 'react'
import { MIcon, FaSolid } from './MaterialIcon.jsx'
import SpinKitFadingFour from './Spinner.jsx'
import { theme } from '../theme.js'
import { t, useLanguage } from '../i18n.js'
import { useDeviceInfoModel } from '../models/DeviceInfoModel.js'
import { shimmerColor } from '../models/ProfileModel.js'
import { deviceCpuGradientColor, formatRefreshRate } from '../utils/deviceFunctions.js'
import { queryGlobalRank, queryLevelRank, isMe, currentRankUser } from '../data/globalRankData.js'

const clampName = (name) => {
  const s = (name || 'Joueur').padEnd(12).slice(0, 12).trimEnd()
  return s
}

export default function DeviceInfoPage({ onBack, onShowSnack }) {
  useLanguage() // re-rend la page quand la langue change (t() n'est pas réactif)
  const model = useDeviceInfoModel()
  const { device, detecting, benchmarking, phase, progress, score, runBenchmark } = model
  const me = currentRankUser()
  const level = me.subcriptionLevel ?? 0

  // ── Bouton « Lancer le benchmark » (logique identique au Dart) ──
  const handleBenchmark = async () => {
    if (benchmarking) return
    const result = await runBenchmark()
    if (result === -1) {
      // actions.localNotifications('Benchmark déjà enregistré', 'Cet appareil est déjà présent dans le classement.')
      onShowSnack(t('Benchmark déjà enregistré'), theme.colors.info, 4000)
    } else if (result > 0) {
      onShowSnack(t('Benchmark terminé'), theme.colors.info, 4000)
    } else {
      onShowSnack(t('Benchmark indisponible sur cet appareil'), theme.colors.info, 4000)
    }
  }

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: theme.colors.primaryBackground }}>
      {/* ── AppBar ── */}
      <div
        className="relative z-10 flex shrink-0 items-center px-4"
        style={{ height: 70, background: theme.colors.primary, boxShadow: '0 2px 4px rgba(0,0,0,.25)' }}
      >
        <button
          onClick={onBack}
          className="flex items-center justify-center"
          style={{ width: 40, height: 40, borderRadius: 8, background: theme.colors.primaryBackground }}
          aria-label={t('Retour')}
        >
          <MIcon name="arrow_back" variant="rounded" size={25} color={theme.colors.primaryText} />
        </button>
      </div>

      {/* ── Body ── */}
      <div
        className="relative flex-1 overflow-hidden"
        style={{ background: `linear-gradient(to bottom, ${theme.colors.primary} 0%, ${theme.colors.primaryBackground} 100%)` }}
      >
        {detecting || !device ? (
          <div className="flex h-full items-center justify-center">
            <SpinKitFadingFour size={50} color={theme.colors.primary} />
          </div>
        ) : (
          <PageView
            page={model.pageViewController}
            onPage={model.setPageViewController}
            pages={[
              <InfoPage
                key="info"
                device={device}
                score={score}
                benchmarking={benchmarking}
                phase={phase}
                progress={progress}
                onBenchmark={handleBenchmark}
              />,
              <RankPage key="rank" level={level} />,
            ]}
          />
        )}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
//  PageView horizontal (2 pages, scroll natif + indicateur)
// ═══════════════════════════════════════════════════════════════
function PageView({ page, onPage, pages }) {
  const ref = useRef(null)

  const goTo = (i) => {
    const el = ref.current
    if (!el) return
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
    onPage(i)
  }

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onScroll = () => {
      const i = Math.round(el.scrollLeft / (el.clientWidth || 1))
      if (i !== page) onPage(i)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [page, onPage])

  return (
    <div className="relative h-full">
      <div
        ref={ref}
        className="flex h-full overflow-x-auto overflow-y-hidden"
        style={{
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          overscrollBehaviorX: 'contain',
          paddingBottom: 40,           // Padding(bottom: 40) du Dart
        }}
      >
        {pages.map((child, i) => (
          <div
            key={i}
            className="h-full w-full shrink-0 overflow-y-auto"
            style={{
              scrollSnapAlign: 'center',
              scrollbarWidth: 'none',
              overscrollBehaviorY: 'contain',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            {child}
          </div>
        ))}
      </div>

      {/* SmoothPageIndicator — SlideEffect 8×8, radius 8, spacing 8 */}
      <div
        className="pointer-events-none absolute inset-x-0 flex items-center justify-center"
        style={{ bottom: 16 }}
      >
        <div className="pointer-events-auto flex items-center" style={{ gap: 8 }}>
          {pages.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`page ${i + 1}`}
              style={{
                width: 8, height: 8, borderRadius: 8,
                background: i === page ? theme.colors.primary : theme.colors.accent1,
                transition: 'background-color 200ms ease',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
//  Page 1 — informations de l'appareil
// ═══════════════════════════════════════════════════════════════
function InfoPage({ device, score, benchmarking, phase, progress, onBenchmark }) {
  const d = device
  const or = (v, fallback) => (v == null || v === '' ? fallback : v)
  const est = (v, estimated) => (v == null ? null : estimated ? `≈ ${v}` : `${v}`)
  const meta = d.meta || {}
  const gradFrom = deviceCpuGradientColor(d.deviceCpu, false)
  const gradTo = deviceCpuGradientColor(d.deviceCpu, true)

  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Fais glisser pour voir le classement */}
      <div className="flex items-center" style={{ gap: 8 }}>
        <MIcon name="swipe_left" size={24} color={theme.colors.secondaryText} />
        <span style={{ fontFamily: theme.fonts.primary, fontSize: 13, fontWeight: 600, color: theme.colors.secondaryText }}>
          {t('Fais glisser pour voir le classement')}
        </span>
      </div>

      {/* ── Carte CPU / GPU / Android ── */}
      <Card>
        <div className="flex items-start" style={{ gap: 10 }}>
          <div
            className="flex shrink-0 flex-col items-center justify-center"
            style={{
              width: 140, height: 140, borderRadius: 12, padding: 12, gap: 8,
              background: `linear-gradient(to bottom, ${gradFrom} 0%, ${gradTo} 100%)`,
            }}
          >
            <MIcon name="memory" size={36} color="#FFFFFF" />
            <span
              className="text-center"
              style={{ fontFamily: theme.fonts.secondary, fontSize: 14, fontWeight: 600, color: '#FFFFFF', lineHeight: 1.25 }}
            >
              {or(d.deviceCpu, t('PROCESSEUR'))}
            </span>
          </div>

          <div className="flex min-w-0 flex-col items-start" style={{ gap: 8, paddingTop: 8 }}>
            <span className="truncate w-full" style={bodyText()}>
              GPU : {or(d.deviceGpu, t('Non identifié'))}
            </span>
            <span style={bodyText()}>
              {t('Version Android')} {or(d.deviceAndroidVersion, t('inconnu'))}
            </span>
            {meta.soc && (
              <span style={subText()}>{meta.soc}{t(' (déduit du GPU)')}</span>
            )}
          </div>
        </div>

        <span style={bodyText()}>
          {t('Matériel :')} {or(d.deviceHardware, t('Non disponible'))} · ABI : {or(d.deviceAbi, t('Non disponible'))}
        </span>
      </Card>

      {/* ── Appareil Android ── */}
      <Card>
        <span style={cardTitle()}>{t('Appareil Android')}</span>
        <span style={headline()}>
          {or(d.deviceModel, t('Modèle non disponible'))}
        </span>
        {d.deviceModelCode && d.deviceModelCode !== d.deviceModel && (
          <span style={subText()}>{t('Code modèle :')} {d.deviceModelCode}</span>
        )}
      </Card>

      {/* ── Mémoire et stockage ── */}
      <Card>
        <span style={cardTitle()}>{t('Mémoire et stockage')}</span>
        <span style={bodyText()}>
          {t('RAM Total :')} {est(or(d.deviceRamMb, '…'), meta.ramEstimated)} Mb
        </span>
        <span style={bodyText()}>
          {t('RAM disponible :')} {est(or(d.deviceAvailableRamMb, '…'), meta.ramEstimated)} Mb
        </span>
        <span style={bodyText()}>
          {t('Stockage libre :')} {est(or(d.deviceStorageFreeGb, '…'), meta.storageEstimated)} Gb / {est(or(d.deviceStorageTotalGb, '…'), meta.storageEstimated)} Gb
        </span>
      </Card>

      {/* ── Écran ── */}
      <Card>
        <span style={cardTitle()}>{t('Écran')}</span>
        <span style={bodyText()}>
          {t('Résolution d’écran :')} {or(d.deviceScreenResolution, t('Non disponible'))} {t('Pixels')}
        </span>
        <span style={bodyText()}>
          {t('Densité de pixels :')} {or(d.deviceScreenDensityDpi, '…')} {t('PPP')}
        </span>
        <span style={bodyText()}>
          {t('Taux de rafraîchissement :')} {d.deviceScreenRefreshRate ? formatRefreshRate(d.deviceScreenRefreshRate) : '…'}Hz
        </span>
      </Card>

      {/* ── Benchmark CPU + GPU ── */}
      <Card>
        <span style={cardTitle()}>{t('Benchmark CPU + GPU')}</span>
        <span style={headline()}>
          {t('Score record :')} {score ? score : '0'}
        </span>
        <span style={subText()}>{t('Test CPU et rendu graphique de l’appareil')}</span>

        <button
          onClick={onBenchmark}
          disabled={benchmarking}
          className="relative w-full overflow-hidden"
          style={{
            height: 52, borderRadius: 8, background: theme.colors.primary,
            color: '#FFFFFF', fontWeight: 600, fontSize: 15, fontFamily: theme.fonts.secondary,
            opacity: benchmarking ? 0.85 : 1,
          }}
        >
          {/* barre de progression du test (amélioration) */}
          {benchmarking && (
            <span
              className="absolute inset-y-0 left-0"
              style={{ width: `${progress}%`, background: 'rgba(255,255,255,.22)', transition: 'width 220ms ease' }}
            />
          )}
          <span className="relative">
            {benchmarking ? `${t('Test en cours...')} ${progress}%` : t('Lancer le benchmark')}
          </span>
        </button>
        {benchmarking && phase && (
          <span style={subText()}>{t('Phase :')} {PHASE_LABEL[phase] ? t(PHASE_LABEL[phase]) : phase}</span>
        )}
      </Card>

      {/* ── Détection (nouveau) : ce qui est mesuré, ce qui est estimé ── */}
      <Card>
        <span style={cardTitle()}>{t('Détection')}</span>
        <span style={bodyText()}>
          {t('Source :')} {SOURCE_LABEL[meta.source] ? t(SOURCE_LABEL[meta.source]) : '—'}
        </span>
        <span style={bodyText()}>
          {t('Architecture :')} {or(meta.arch && meta.bitness ? `${meta.arch} ${meta.bitness}-bit` : meta.arch, t('Non disponible'))} · {t('Cœurs :')} {or(meta.cores, '—')}
        </span>
        <span style={bodyText()}>
          {t('Batterie :')} {meta.battery ? `${meta.battery.level} %${meta.battery.charging ? ` · ${t('en charge')}` : ''}` : t('Non exposée par le navigateur')}
        </span>
        <span style={bodyText()}>
          {t('Réseau :')} {meta.connection
            ? `${(meta.connection.type || '—').toUpperCase()}${meta.connection.downlinkMbps ? ` · ${meta.connection.downlinkMbps} Mb/s` : ''}`
            : t('Non disponible')}
        </span>
        <span style={bodyText()}>
          {t('Écran tactile :')} {meta.touchPoints != null ? `${meta.touchPoints} ${t('points')}` : '—'} · DPR {meta.dpr || '—'}
        </span>
        {meta.gpuRendererRaw && (
          <span style={{ ...subText(), wordBreak: 'break-word' }}>{meta.gpuRendererRaw}</span>
        )}
      </Card>

      <div style={{ height: 8 }} />
    </div>
  )
}

const PHASE_LABEL = {
  alu: 'calcul entier',
  fp: 'calcul flottant',
  mem: 'mémoire vive',
  hash: 'hachage',
  gpu: 'GPU (WebGL)',
  fps: 'fluidité',
  done: 'terminé',
}
const SOURCE_LABEL = {
  bridge: 'pont natif Android (exact)',
  hints: 'User-Agent Client Hints (exact)',
  ua: 'User-Agent (approximatif)',
}

// ═══════════════════════════════════════════════════════════════
//  Page 2 — classements
// ═══════════════════════════════════════════════════════════════
function RankPage({ level }) {
  const global = queryGlobalRank(50)
  const byLevel = queryLevelRank(level, 50)
  const ROLE = ['Noob', 'Pro', 'Elite', 'Maître', 'Idole', 'Admis'][Math.min(level, 5)]

  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <span style={{ fontFamily: theme.fonts.secondary, fontSize: 15, fontWeight: 700, color: theme.colors.primaryText }}>
        {t('Classement global')}
      </span>
      <span style={subText()}>{t('Top 50: joueurs classés')}</span>

      <div style={{ height: 280, overflowY: 'auto', overscrollBehavior: 'contain' }}>
        {global.length === 0 ? (
          <RankEmptyState />
        ) : (
          <div className="flex flex-col" style={{ gap: 8 }}>
            {global.map((u, i) => <RankRow key={u.uid || `${u.displayName}-${i}`} user={u} index={i} />)}
          </div>
        )}
      </div>

      <span style={{ fontFamily: theme.fonts.secondary, fontSize: 16, fontWeight: 700, color: theme.colors.primaryText, marginTop: 4 }}>
        {t('Classement de mon niveau')}
      </span>
      <span style={subText()}>{t('Top 50: Niveau')} {level} · {ROLE}</span>

      <div style={{ height: 240, overflowY: 'auto', overscrollBehavior: 'contain' }}>
        {byLevel.length === 0 ? (
          <RankEmptyState />
        ) : (
          <div className="flex flex-col" style={{ gap: 8 }}>
            {byLevel.map((u, i) => <LevelRow key={u.uid || `${u.displayName}-${i}`} user={u} />)}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end" style={{ gap: 8 }}>
        <span style={subText()}>{t('Glisse vers la droite pour revoir tes infos')}</span>
        <MIcon name="swipe_right" size={24} color={theme.colors.secondaryText} />
      </div>
    </div>
  )
}

/** Ligne du classement global — couronne + bordure or/argent/bronze */
function RankRow({ user, index }) {
  const mine = isMe(user)
  const borderColor = mine
    ? theme.colors.primary
    : index === 2 ? '#CD7F32'
    : index === 1 ? '#C0C0C0'
    : index === 0 ? '#FFBB00'
    : '#00000000'
  const crownColor = index === 0 ? '#FFBB00' : index === 1 ? '#C0C0C0' : '#CD7F32'
  const cardColor = index === 0 ? '#FFBB00' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : theme.colors.secondaryBackground

  return (
    <div
      className="relative w-full"
      style={{ background: theme.colors.secondaryBackground, borderRadius: 12, border: `1px solid ${borderColor}` }}
    >
      <div className="flex items-center" style={{ padding: 5, gap: 8 }}>
        {/* Avatar avec anneau de couleur pour le podium */}
        <div style={{ padding: 1, borderRadius: 24, background: cardColor }}>
          <div style={{ width: 42, height: 42, borderRadius: '50%', overflow: 'hidden' }}>
            <img src={user.photoUrl || '/assets/images/profile_default.jpg'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>

        <div className="min-w-0 flex-1 flex flex-col">
          <div className="flex min-w-0 items-center" style={{ gap: 2 }}>
            <NameShimmer user={user} overflow="fade" />
            {((user.isVerified && user.subcriptionLevel === 4 && user.subscriptionRole === 'Idole') ||
              (user.subcriptionLevel === 5 && user.subscriptionRole === 'Admis')) && (
              <MIcon name="verified" size={16} color={theme.colors.primary} />
            )}
            {user.subcriptionLevel >= 1 && user.subscriptionRole ? (
              <span
                style={{
                  marginLeft: 3, padding: 3, borderRadius: 5, fontSize: 10, fontWeight: 600,
                  color: '#111827', background: '#7FEE8B60', border: '1px solid #EA885D',
                }}
              >
                {user.subscriptionRole}
              </span>
            ) : null}
          </div>
          <span className="truncate" style={{ fontFamily: theme.fonts.primary, fontSize: 12, fontWeight: 600, color: theme.colors.secondaryText }}>
            {user.deviceModel || 'Android'}
          </span>
        </div>

        <span style={{ fontFamily: theme.fonts.secondary, fontSize: 15, fontWeight: 600, color: theme.colors.primaryText }}>
          {user.deviceBenchmarkScore || '0'}
        </span>
      </div>

      {/* Couronne (top 3) — FaIcon(crown), size 20, décalée à gauche */}
      {index < 3 && (
        <div className="pointer-events-none absolute" style={{ left: 18, top: 8 }}>
          <FaSolid name="crown" size={20} color={crownColor} />
        </div>
      )}
    </div>
  )
}

/** Ligne du classement par niveau — pas de couronne, bordure primary si c'est moi */
function LevelRow({ user }) {
  const mine = isMe(user)
  return (
    <div
      className="flex w-full items-center"
      style={{
        background: theme.colors.secondaryBackground, borderRadius: 12, padding: 5, gap: 8,
        border: `1px solid ${mine ? theme.colors.primary : '#00000000'}`,
      }}
    >
      <div style={{ width: 42, height: 42, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
        <img src={user.photoUrl || '/assets/images/profile_default.jpg'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <div className="min-w-0 flex-1 flex flex-col">
        <div className="flex min-w-0 items-center" style={{ gap: 2 }}>
          <NameShimmer user={user} overflow="ellipsis" />
          {((user.isVerified && user.subcriptionLevel === 4 && user.subscriptionRole === 'Idole') ||
            (user.subcriptionLevel === 5 && user.subscriptionRole === 'Admis')) && (
            <MIcon name="verified" size={16} color={theme.colors.primary} />
          )}
          {user.subscriptionRole ? (
            <span
              style={{
                marginLeft: 3, padding: 3, borderRadius: 5, fontSize: 10, fontWeight: 600,
                color: '#111827', background: '#7FEE8B60', border: '1px solid #EA885D',
              }}
            >
              {user.subscriptionRole}
            </span>
          ) : null}
        </div>
        <span className="truncate" style={{ fontFamily: theme.fonts.primary, fontSize: 12, fontWeight: 600, color: theme.colors.secondaryText }}>
          {user.deviceModel || 'Android'}
        </span>
      </div>
      <span style={{ fontFamily: theme.fonts.secondary, fontSize: 15, fontWeight: 600, color: theme.colors.primaryText }}>
        {user.deviceBenchmarkScore || '0'}
      </span>
    </div>
  )
}

/** Nom animé — ShimmerEffect 1000 ms, couleur selon le rôle (comme le Dart) */
function NameShimmer({ user, overflow }) {
  const base = shimmerColor(user.subcriptionLevel ?? 0, user.subscriptionRole, theme.colors)
  return (
    <span
      className="shimmer-name truncate"
      style={{
        fontFamily: theme.fonts.secondary, fontSize: 14, fontWeight: 600,
        backgroundImage: `linear-gradient(100deg, ${base} 20%, #FFFFFF 40%, ${base} 60%)`,
        color: base,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        maxWidth: '52%',
        ...(overflow === 'ellipsis' ? { textOverflow: 'ellipsis' } : {}),
      }}
    >
      {clampName(user.displayName)}
    </span>
  )
}

/** GlobalRankEmptyStateWidget */
function RankEmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center" style={{ gap: 8, padding: 16 }}>
      <MIcon name="leaderboard" size={40} color={theme.colors.secondaryText} />
      <span style={{ ...subText(), textAlign: 'center' }}>
        {t('Aucun joueur classé pour le moment')}
      </span>
    </div>
  )
}

// ── styles partagés ────────────────────────────────────────────
function Card({ children }) {
  return (
    <div
      className="flex w-full flex-col items-start"
      style={{ background: theme.colors.secondaryBackground, borderRadius: 12, padding: 10, gap: 10 }}
    >
      {children}
    </div>
  )
}

// ⚠️ Ces styles sont des FONCTIONS : lus au rendu, ils suivent le thème.
//    (un objet module-level gèlerait la couleur claire au chargement)
const bodyText = () => ({            // bodyMedium  → secondaryText
  fontFamily: theme.fonts.primary,
  fontSize: 14,
  color: theme.colors.secondaryText,
  lineHeight: 1.35,
})
const subText = () => ({             // labelMedium → secondaryText
  fontFamily: theme.fonts.primary,
  fontSize: 12,
  color: theme.colors.secondaryText,
  lineHeight: 1.35,
})
const cardTitle = () => ({           // titleMedium 16 → primaryText
  fontFamily: theme.fonts.robotoNative,
  fontSize: 16,
  fontWeight: 500,
  color: theme.colors.primaryText,
})
const headline = () => ({            // headlineSmall / titleMedium → primaryText
  fontFamily: theme.fonts.secondary,
  fontSize: 22,
  fontWeight: 700,
  color: theme.colors.primaryText,
  lineHeight: 1.2,
})
