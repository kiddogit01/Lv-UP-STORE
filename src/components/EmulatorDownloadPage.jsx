import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { currentUser } from '../data/userData.js'
import { formatCompact } from '../data/commentsData.js'
import { showUnityInterstitial } from '../models/GamesDownloadModel.js'
import { useEmulatorDownloadModel } from '../models/EmulatorDownloadModel.js'
import { theme } from '../theme.js'

const DOWNLOAD_LIMITS = { 0: 3, 1: 6, 2: 12 }
const FALLBACK_VIDEO = 'https://cdn.pixabay.com/video/2021/09/27/89894-616430996_tiny.mp4'
const openURL = (url) => { if (url) window.open(url, '_blank', 'noopener,noreferrer') }

const fileLabel = (type, index) => {
  if (index === 1) {
    if (type === 'PS3') return 'Update'
    if (type === 'NS') return 'Firmawer'
    if (type === 'PSVita') return 'Firmawer 1'
    if (type === 'PS2') return 'Bios'
  }
  if (index === 2) {
    if (type === 'NS') return 'ProdKeys'
    if (type === 'PSVita') return 'Firmawer 2'
  }
  return ''
}

// EmulatorDownloadWidget (/emulatorDownload?emulatorRef=…)
// Champs identiques à EmulatorRecord. Les compteurs locaux remplacent les
// mises à jour Firestore tant qu'aucun backend n'est branché dans cette app.
export default function EmulatorDownloadPage({ emulator, onBack, onShowSnack }) {
  const model = useEmulatorDownloadModel()
  const [downloadState, setDownloadState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('lvup-emulator-download-state') || 'null')
      if (saved?.date === new Date().toDateString()) return saved
    } catch { /* storage indisponible : état local en mémoire */ }
    return { count: currentUser.dailyDownloadCount || 0, date: new Date().toDateString() }
  })
  const [limitPopup, setLimitPopup] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const [downloadCount, setDownloadCount] = useState(emulator?.downloadCount || 0)
  const record = emulator || {}
  const level = currentUser.subcriptionLevel || 0
  const limit = DOWNLOAD_LIMITS[level]

  const download = async (url, actionKey, countEmulator = false) => {
    if (!url) return
    const today = new Date().toDateString()
    const currentCount = downloadState.date === today ? downloadState.count : 0
    if (limit != null && currentCount >= limit) {
      setLimitPopup(true)
      onShowSnack(`Limite quotidienne atteinte pour votre niveau ${level}`, theme.colors.error, 3000)
      return
    }
    if (level >= 3 && currentCount >= 9999) return

    // Flutter lance un interstitiel pour les niveaux 0, 1 et 4.
    if ([0, 1, 4].includes(level)) {
      const shown = await showUnityInterstitial(level)
      const resultSetters = {
        Android: model.setInterstitialShownAndroid,
        File1: model.setInterstitialShownFile1,
        File2: model.setInterstitialShownFile2,
      }
      resultSetters[actionKey]?.(shown)
      if (!shown) {
        onShowSnack('Accès refusé (Bloqueur de Pub détecté)', theme.colors.error, 3000)
        return
      }
    }

    openURL(url)
    const nextState = { count: currentCount + 1, date: today }
    setDownloadState(nextState)
    if (countEmulator) setDownloadCount((value) => value + 1)
    try { localStorage.setItem('lvup-emulator-download-state', JSON.stringify(nextState)) } catch { /* stockage facultatif */ }
  }

  const title = record.name || 'Game - Emulator'
  const image = record.image || 'https://i.ibb.co/fY7B6jcb/image.webp'
  const video = record.videoBackground || FALLBACK_VIDEO
  const files = [
    { field: 'file1', url: record.file1 },
    { field: 'file2', url: record.file2 },
  ].filter(({ url }) => Boolean(url))
  const screenshots = [record.screenshot1, record.screenshot2, record.screenshot3].filter(Boolean)

  return (
    <section className="absolute inset-0 z-[46] flex flex-col" style={{ background: theme.colors.primaryBackground }}>
      <header className="z-10 shrink-0 flex items-center px-4" style={{ height: 70, background: theme.colors.secondary, boxShadow: '0 2px 4px rgba(0,0,0,.25)' }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} aria-label="Retour" className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 8, background: theme.colors.primaryBackground, marginRight: 10 }}>
          <MIcon name="arrow_back" variant="rounded" size={25} color={theme.colors.primaryText} />
        </motion.button>
      </header>
      <div className="flex-1 overflow-y-auto no-scrollbar" style={{ background: theme.colors.primaryBackground }}>
        <div className="relative h-[225px] overflow-hidden">
          {!videoFailed && <video key={video} src={video} autoPlay muted loop playsInline onError={() => setVideoFailed(true)} className="absolute inset-0 h-full w-full object-cover" />}
          <div className="absolute inset-x-0 top-0 h-[100px]" style={{ background: `linear-gradient(to bottom, ${theme.colors.secondary}, transparent)` }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 0%, ${theme.colors.primaryBackground} 100%)` }} />
          <div className="absolute inset-0 flex flex-col justify-end p-3">
            <button onClick={() => openURL(record.organisationOfficialPage || 'https://www.gamelvup.com/')} className="self-start text-[14px] font-semibold" style={{ color: '#FABDA2', textShadow: '0 0 4px #6B7280' }}>{record.organisation || 'GAME Lv-UP'}</button>
            <h1 className="text-[28px] font-bold leading-tight text-white" style={{ fontFamily: theme.fonts.primary, textShadow: '0 0 4px rgba(0,0,0,.3)' }}>{title}</h1>
            <div className="mt-3 flex items-end gap-2.5">
              <div className="shrink-0 rounded-xl p-0.5" style={{ background: theme.colors.secondaryBackground }}>
                <img src={image} alt={title} className="h-20 w-20 rounded-[10px] object-cover" />
              </div>
              <div className="flex items-end gap-3 pb-1">
                <div className="flex flex-col items-start">
                  <MIcon name="download" size={18} color={theme.colors.primaryText} />
                  <span className="text-[12px] font-semibold" style={{ color: theme.colors.secondaryText }}>{record.storageSpace ? `${record.storageSpace} Mb` : ''}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[16px] font-bold" style={{ color: theme.colors.primaryText }}>Plus de {formatCompact(Number(downloadCount))}</span>
                  <span className="text-[12px] font-semibold" style={{ color: theme.colors.secondaryText }}>Téléchargements</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 flex flex-col" style={{ gap: 10 }}>
          {record.emulatorAndroid && (
            <motion.button whileTap={{ scale: 0.98 }} onClick={() => download(record.emulatorAndroid, 'Android', true)} className="flex h-[60px] w-full items-center justify-center gap-[7px] rounded-xl border p-[5px] shadow-sm" style={{ background: theme.colors.secondaryBackground, borderColor: theme.colors.secondary, color: theme.colors.primaryText }}>
              <MIcon name="android" size={23} color={theme.colors.primaryText} />
              <span className="text-[16px] font-semibold">Telecharger</span>
            </motion.button>
          )}

          {files.length > 0 && <h2 className="text-[16px] font-semibold" style={{ color: theme.colors.primaryText, fontFamily: theme.fonts.roboto }}>Fichiers supplémentaires</h2>}
          {files.length > 0 && (
            <div className="flex items-center gap-2.5">
              {files.map(({ field, url }) => {
                const fileNumber = Number(field.slice(-1))
                return (
                  <motion.button key={`${record.id || record.reference || title}-${field}`} whileTap={{ scale: 0.98 }} onClick={() => download(url, field === 'file1' ? 'File1' : 'File2')} className="flex h-[60px] min-w-0 flex-1 items-center justify-center gap-[7px] rounded-xl border p-[5px] shadow-sm" style={{ background: theme.colors.secondaryBackground, borderColor: theme.colors.secondary, color: theme.colors.primaryText }}>
                    <MIcon name="insert_drive_file" size={22} color={theme.colors.primaryText} />
                    <span className="text-[16px] font-semibold">{fileLabel(record.type, fileNumber)}</span>
                  </motion.button>
                )
              })}
            </div>
          )}

          <h2 className="mt-1 text-[16px] font-semibold" style={{ color: theme.colors.primaryText, fontFamily: theme.fonts.roboto }}>À propos</h2>
          {screenshots.length > 0 && (
            <div className="-mx-3 flex gap-3 overflow-x-auto px-3 pb-1">
              {screenshots.map((src, index) => (
                <div key={`${src}-${index}`} className="shrink-0 rounded-xl p-[3px] shadow-sm" style={{ background: theme.colors.secondaryBackground }}>
                  <img src={src} alt={`${title} capture ${index + 1}`} className="h-[180px] w-[130px] rounded-xl object-cover" />
                </div>
              ))}
            </div>
          )}
          {record.description && <p className="whitespace-pre-wrap text-[14px] leading-relaxed" style={{ color: theme.colors.secondaryText }}>{record.description}</p>}
        </div>
      </div>

      <AnimatePresence>
        {limitPopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 p-6" onClick={() => setLimitPopup(false)}>
            <motion.div initial={{ scale: 0.9, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }} className="w-full rounded-[24px] bg-white p-6 text-center" onClick={(event) => event.stopPropagation()}>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full" style={{ background: 'rgba(255,89,100,.12)' }}><MIcon name="timer" size={30} color={theme.colors.error} /></div>
              <h3 className="mt-4 text-[19px] font-extrabold" style={{ fontFamily: theme.fonts.montserrat, color: theme.colors.primaryText }}>Limite atteinte</h3>
              <p className="mt-2 text-[14px]" style={{ color: theme.colors.secondaryText }}>Tu as atteint <b>{limit}</b> téléchargements aujourd’hui (niveau {level}).<br />Monte de niveau pour en débloquer plus.</p>
              <button onClick={() => setLimitPopup(false)} className="mt-5 h-[44px] w-full rounded-xl font-bold text-white" style={{ background: theme.colors.primary }}>Compris</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
