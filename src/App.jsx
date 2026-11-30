import { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MIcon } from './components/MaterialIcon.jsx'
import Header from './components/Header.jsx'
import HeroCarousel from './components/HeroCarousel.jsx'
import CollectionGrid from './components/CollectionGrid.jsx'
import PremiumBanner from './components/PremiumBanner.jsx'
import { SocialGrid, FooterLinks } from './components/SocialAndFooter.jsx'
import { theme, applyTheme, snackBarColors } from './theme.js'
import { t, useLanguage } from './i18n.js'
import { normalizeExpiredSubscription, useHomePageModel } from './models/HomePageModel.js'
import GamePage from './components/GamePage.jsx'
import SalonPage from './components/SalonPage.jsx'
import ProfilePage from './components/ProfilePage.jsx'
import GamesDetailPage from './components/GamesDetailPage.jsx'
import GameCollectionPage from './components/GameCollectionPage.jsx'
import AllCollectionsPage from './components/AllCollectionsPage.jsx'
import NotificationPage from './components/NotificationPage.jsx'
import SettingPage from './components/SettingPage.jsx'
import SettingLanguageSheet from './components/SettingLanguageSheet.jsx'
import AbonnementsPage from './components/AbonnementsPage.jsx'
import DeviceInfoPage from './components/DeviceInfoPage.jsx'
import { prewarmDeviceInfo } from './utils/devicePrewarm.js'
import GamesDownloadPage from './components/GamesDownloadPage.jsx'
import EmulatorListePage from './components/EmulatorListePage.jsx'
import EmulatorDownloadPage from './components/EmulatorDownloadPage.jsx'
import BottomNav from './components/BottomNav.jsx'
import { useAds } from './ads/useAds.js'
import { currentUser } from './data/userData.js'

// ── Libellés/colors du bouton Premium, repris du HomePage FlutterFlow ──
const LEVEL_COLORS = { 1: '#16A34A', 2: '#6608AD', 3: '#AD7408', 4: '#0C6DB6', 5: '#EE8B60' }
const LEVEL_MSGS = { 1: 'Tu es déjà au niveau 1', 2: 'Tu es déjà au niveau 2', 3: 'Tu es déjà au niveau 3', 4: 'Tu es déjà au niveau 4', 5: 'tu es un admis !' }

// ── Transition d'onglet (version précédente) ──────────────────
//  La page entrante apparaît en fondu et remonte de 14px par-dessus l'ancienne,
//  qui reste en place et opaque dessous : aucun mélange, aucun trou.
//  Aucun démontage → toujours 0 ms de latence.
const LAYER_TRANSITION = {
  transition: 'opacity 190ms cubic-bezier(.4,0,.2,1), transform 260ms cubic-bezier(.22,1,.36,1)',
  willChange: 'opacity, transform',
}

const layerStyle = (state) => ({
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  ...LAYER_TRANSITION,
  // state : 'active' | 'leaving' | 'hidden'
  //  - active  : entre en fondu + remontée de 14px
  //  - leaving : reste exactement en place, opaque (aucun flash)
  //  - hidden  : invisible, prête à rejouer son entrée
  opacity: state === 'hidden' ? 0 : 1,
  transform: state === 'hidden' ? 'translate3d(0,14px,0)' : 'translate3d(0,0,0)',
  pointerEvents: state === 'active' ? 'auto' : 'none',
  zIndex: state === 'active' ? 3 : state === 'leaving' ? 2 : 1,
  backfaceVisibility: 'hidden',
})

export default function App() {
  // HomePageModel (home_page_model.dart) : pageViewController, niveau3, headerModel
  const model = useHomePageModel()
  const [, setUserRevision] = useState(0)
  const { maybeShowInterstitial } = useAds()   // équivalent initUnityAds() + interstitial
  const [toast, setToast] = useState(null)          // SnackBar FlutterFlow
  const [paywall, setPaywall] = useState(false)     // RevenueCat presentPaywall('default3','lv3')
  const [page, setPage] = useState('home')          // Routes : HomePage (/homePage) ↔ Game (/game) …
  const [leaving, setLeaving] = useState(null)      // page sortante pendant la transition
  const leaveTimer = useRef(null)
  const [gameCollection, setGameCollection] = useState('') // param collection (GameCollectionWidget)
  const [selectedGame, setSelectedGame] = useState(null)   // GamesDetailWidget (gameRef)
  const [downloadGame, setDownloadGame] = useState(null)   // GamesDownloadWidget (gameRef)
  const [collectionPage, setCollectionPage] = useState(null) // GameCollectionWidget (collection)
  const [allCollections, setAllCollections] = useState(false) // AllCollectionsWidget
  const [emulatorList, setEmulatorList] = useState(false) // EmulatorListeWidget (/emulatorListe)
  const [selectedEmulator, setSelectedEmulator] = useState(null) // EmulatorDownloadWidget (emulatorRef)
  const [notifications, setNotifications] = useState(false)   // NotificationWidget
  const [settings, setSettings] = useState(false)             // SettingWidget
  const [abonnements, setAbonnements] = useState(false) // AbonnementsWidget (/abonnements)
  const [deviceInfo, setDeviceInfo] = useState(false)          // DeviceInfoWidget (/device-info)
  const [themeMode, setThemeMode] = useState('system')        // ThemeMode.system | light | dark
  const [, setThemeTick] = useState(0)

  // setDarkModeSetting(context, mode) — applique puis re-render
  const changeTheme = useCallback((mode) => {
    applyTheme(mode)
    setThemeMode(mode)
    setThemeTick((t) => t + 1)
  }, [])

  // Application initiale + suivi du mode système (ThemeMode.system)
  useEffect(() => {
    applyTheme(themeMode)
    setThemeTick((t) => t + 1)
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return undefined
    const onChange = () => {
      if (themeMode === 'system') { applyTheme('system'); setThemeTick((t) => t + 1) }
    }
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [themeMode])
  const [selectedSalon, setSelectedSalon] = useState(null) // SalonGeneralWidget (salonRef)
  const [routeSheet, setRouteSheet] = useState(null)       // Setting / Abonnements / SettingLogout…
  const [levelPopup, setLevelPopup] = useState(false)      // PopUpGamesLevel2Widget

  // Cartes Collections de la Home → page Game filtrée (transition fade, comme PageTransitionType.fade)
  const ORDER = ['home', 'game', 'salon', 'profile']
  const goTo = (next) => {
    if (next === page) return
    setLeaving(page)
    setPage(next)
    clearTimeout(leaveTimer.current)
    leaveTimer.current = setTimeout(() => setLeaving(null), 280)
  }

  const goToGame = (collection = '') => { setGameCollection(collection); goTo('game') }

  useEffect(() => () => clearTimeout(leaveTimer.current), [])

  // La langue courante : re-rend toute l'app quand elle change
  useLanguage()

  // HomePage FlutterFlow remet à Noob les abonnements pubs/plan échus,
  // uniquement quand les deux dates source existent et sont passées.
  useEffect(() => {
    if (normalizeExpiredSubscription(currentUser)) setUserRevision((v) => v + 1)
  }, [])

  // Détection matérielle pré-chauffée pendant un temps mort :
  // la page « Mon smartphone » s'ouvre alors instantanément.
  useEffect(() => { prewarmDeviceInfo() }, [])

  // ── APK Android (Capacitor) : bouton retour matériel ──
  // Ferme le calque ouvert en dernier ; si rien n'est ouvert, quitte l'app.
  // Sur le web, ce bloc ne fait rien (window.Capacitor absent).
  useEffect(() => {
    if (typeof window === 'undefined' || !window.Capacitor?.isNativePlatform?.()) return
    let handle = null
    let cancelled = false
    import('@capacitor/app').then(async ({ App: CapApp }) => {
      if (cancelled) return
      handle = await CapApp.addListener('backButton', () => {
        // ordre = pile d'ouverture réelle
        if (deviceInfo) { setDeviceInfo(false); return }
        if (selectedEmulator) { setSelectedEmulator(null); return }
        if (emulatorList) { setEmulatorList(false); return }
        if (downloadGame) { setDownloadGame(null); return }
        if (selectedGame) { setSelectedGame(null); return }
        if (collectionPage) { setCollectionPage(null); return }
        if (allCollections) { setAllCollections(false); return }
        if (notifications) { setNotifications(false); return }
        if (abonnements) { setAbonnements(false); return }
        if (settings) { setSettings(false); return }
        if (routeSheet) { setRouteSheet(null); return }
        if (paywall) { setPaywall(false); return }
        if (levelPopup) { setLevelPopup(false); return }
        if (selectedSalon) { setSelectedSalon(null); return }
        if (page !== 'home') { setPage('home'); return }
        CapApp.exitApp()
      })
    }).catch(() => {})
    return () => { cancelled = true; handle?.remove?.() }
  }, [deviceInfo, selectedEmulator, emulatorList, downloadGame, selectedGame, collectionPage, allCollections,
      notifications, settings, abonnements, routeSheet, paywall, levelPopup, selectedSalon, page])

  // ── APK Android : conserver les barres système hors du contenu web ──
  useEffect(() => {
    if (typeof window === 'undefined' || !window.Capacitor?.isNativePlatform?.()) return
    import('@capacitor/status-bar').then(({ StatusBar }) => {
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {})
      StatusBar.setBackgroundColor({ color: theme.colors.primary }).catch(() => {})
      StatusBar.setStyle({ style: 'LIGHT' }).catch(() => {})
    }).catch(() => {})
  }, [themeMode])

  const showToast = useCallback((msg, bg, ms = 3000) => {
    setToast({ msg, bg })
    setTimeout(() => setToast(null), ms)
  }, [])

  // HomePage FlutterFlow : niveau >= 3 affiche le message du niveau, sinon ouvre le paywall.
  const handleActivate = () => {
    const level = currentUser.subcriptionLevel ?? 0
    if (level >= 3) {
      showToast(t(LEVEL_MSGS[level] || ''), LEVEL_COLORS[level] || 'transparent', 4000)
    } else {
      setPaywall(true)
    }
  }

  const handlePaywallResult = (success) => {
    model.setNiveau3(success) // _model.niveau3 = await presentPaywall(...)
    setPaywall(false)
    if (success) {
      // Aperçu local de l'update Firestore du Flutter (Maître, niveau 3, pubs désactivées).
      currentUser.subscriptionRole = 'Maître'
      currentUser.subcriptionLevel = 3
      currentUser.subscriptionAds = true
      currentUser.isEligibleForGlobalRank = true
      showToast(t('Montée en niveau 3 réussie !'), theme.colors.success, 3000)
    } else {
      showToast(t('Échec de montée en niveau 3'), theme.colors.error)
    }
  }

  return (
    <div
      className="h-[100dvh] w-full flex items-stretch justify-center box-border"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* Cadre mobile sur desktop, plein écran sur mobile */}
      <div
        className="relative w-full max-w-[430px] h-full min-h-0 flex flex-col overflow-hidden bg-white sm:my-0 sm:shadow-[0_0_80px_rgba(0,0,0,.6)]"
        style={{ background: theme.colors.primaryBackground }}
        onClick={() => document.activeElement?.blur()}
      >
        <Header onOpenNotifications={() => setNotifications(true)} />

        {/* Body — les 4 pages restent montées (0 ms de latence, état + scroll conservés) */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <main
            className="page-layer overflow-y-auto no-scrollbar"
            style={{
              ...layerStyle(page === 'home' ? 'active' : leaving === 'home' ? 'leaving' : 'hidden'),
              background: `linear-gradient(to bottom, ${theme.colors.primary} 0%, ${theme.colors.primaryBackground} 50%)`,
            }}
          >
            <div className="flex flex-col pb-4">
              <HeroCarousel />
              <CollectionGrid onSelect={(c) => { if (c.param) setCollectionPage(c.param); else setAllCollections(true) }} />
              <PremiumBanner onActivate={handleActivate} />
              <SocialGrid />
              <FooterLinks />
            </div>
          </main>

          <main className="page-layer" style={layerStyle(page === 'game' ? 'active' : leaving === 'game' ? 'leaving' : 'hidden')}>
            <GamePage collection={gameCollection} onOpenGame={(g) => setSelectedGame(g)} />
          </main>

          <main className="page-layer" style={layerStyle(page === 'salon' ? 'active' : leaving === 'salon' ? 'leaving' : 'hidden')}>
            <SalonPage
              onOpenSalon={(s) => { maybeShowInterstitial(); setSelectedSalon(s) }}
              onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
            />
          </main>

          <main className="page-layer" style={layerStyle(page === 'profile' ? 'active' : leaving === 'profile' ? 'leaving' : 'hidden')}>
            <ProfilePage
              onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
              onOpenSheet={(name) => {
                if (name === 'Setting') setSettings(true)
                else if (name === 'Abonnements') setAbonnements(true)
                else setRouteSheet(name)
              }}
              onLevelPopup={() => setLevelPopup(true)}
            />
          </main>
        </div>

        <BottomNav page={page} onNavigate={(p) => { if (p === 'game') setGameCollection(''); goTo(p) }} />

        {/* ── SnackBar ── */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className="absolute left-4 right-4 bottom-6 z-[70] px-4 py-3.5 rounded-xl shadow-2xl flex items-center gap-2"
              style={{ background: snackBarColors(toast.bg).bg }}
            >
              {/* fond `info` (#FFFFFF) → texte #111827 ; en sombre → surface du thème + texte clair */}
              <MIcon
                name={toast.bg === theme.colors.success ? 'check_circle' : 'cancel'}
                size={20}
                color={snackBarColors(toast.bg).fg}
              />
              <p className="font-medium text-[14px]" style={{ color: snackBarColors(toast.bg).fg }}>{toast.msg}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Paywall RevenueCat (mock) ── */}
        <AnimatePresence>
          {paywall && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end">
              <motion.div
                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="w-full bg-white rounded-t-[28px] p-6 pb-8"
              >
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: theme.colors.bannerOrange }}>
                    <MIcon name="workspace_premium" size={26} color="#000" />
                  </div>
                  <button onClick={() => setPaywall(false)} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center"><MIcon name="close" size={18} color="#333" /></button>
                </div>
                <h3 className="mt-4 text-[22px] font-extrabold" style={{ fontFamily: theme.fonts.montserrat }}>{t('Supprimer les pubs')}</h3>
                <p className="text-gray-500 mt-1 text-[14px]">Offre <b>default3</b> · Entitlement <b>lv3</b> · Paiement mensuel - 3.000 XOF<br />RevenueCat presentPaywall() — branche ton SDK ici.</p>
                <button onClick={() => handlePaywallResult(true)} className="mt-5 w-full h-[50px] rounded-xl font-extrabold flex items-center justify-center gap-2" style={{ background: theme.colors.bannerOrange, fontFamily: theme.fonts.montserrat }}>
                  Acheter — Niveau 3 (Maître) <MIcon name="arrow_forward" size={18} color="#000" />
                </button>
                <button onClick={() => handlePaywallResult(false)} className="mt-2 w-full h-[46px] rounded-xl font-semibold text-gray-500">{t('Annuler')} (échec)</button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── PopUpGamesLevel2Widget (placeholder) ── */}
        <AnimatePresence>
          {levelPopup && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/60"
              onClick={() => setLevelPopup(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className="w-full bg-white rounded-[24px] p-6 text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{ background: 'rgba(255,89,100,.12)' }}>
                  <MIcon name="workspace_premium" size={30} color={theme.colors.error} />
                </div>
                <h3 className="mt-4 text-[19px] font-extrabold" style={{ fontFamily: theme.fonts.montserrat, color: theme.colors.primaryText }}>{t('Niveau 2 requis')}</h3>
                <p className="mt-2 text-[14px]" style={{ color: theme.colors.secondaryText }}>
                  La modification de profil est réservée aux membres de niveau 2 et plus.<br />
                  Ton niveau actuel : <b>0</b>.
                </p>
                <p className="mt-3 text-[12px]" style={{ color: theme.colors.secondaryText }}>→ Envoie-moi <b>pop_up_games_level2_widget</b> pour la version exacte.</p>
                <button onClick={() => setLevelPopup(false)} className="mt-5 w-full h-[44px] rounded-xl text-white font-bold" style={{ background: theme.colors.primary }}>{t('Compris')}</button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── AbonnementsWidget (/abonnements) ── */}
        <AnimatePresence>
          {abonnements && (
            <motion.div
              key="abonnements"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }}
              transition={{ opacity: { duration: 0.19 }, y: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
              className="absolute inset-0 z-[48]"
            >
              <AbonnementsPage
                onBack={() => setAbonnements(false)}
                onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Pages / bottom sheets du menu Profil (à venir) ── */}
        <AnimatePresence>
          {routeSheet && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-50 bg-black/50 flex items-end" onClick={() => setRouteSheet(null)}>
              <motion.div
                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                className={routeSheet === 'SettingLanguage' ? 'w-full' : 'w-full bg-white rounded-t-[28px] p-6 pb-8'}
                style={routeSheet === 'SettingLanguage' ? { background: 'transparent' } : undefined}
                onClick={(e) => e.stopPropagation()}
              >
                {routeSheet === 'SettingLanguage' ? (
                  <SettingLanguageSheet onClose={() => setRouteSheet(null)} />
                ) : (
                  <>
                    <div className="w-10 h-1.5 bg-gray-200 rounded-full mx-auto mb-5" />
                    <h3 className="text-[18px] font-extrabold" style={{ fontFamily: theme.fonts.montserrat }}>{routeSheet}</h3>
                    <p className="mt-2 text-[13px] text-gray-500">{t('Route FlutterFlow :')} <code>{routeSheet}Widget</code></p>
                    <p className="mt-3 text-[14px] text-gray-600 leading-relaxed">Envoie-moi le code de cette page et je la reproduis ici, branchée sur ce point d'entrée.</p>
                    <button onClick={() => setRouteSheet(null)} className="mt-5 w-full h-[48px] rounded-xl text-white font-bold" style={{ background: theme.colors.primary }}>{t('Fermer')}</button>
                  </>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── SalonGeneralWidget (à venir) ── */}
        <AnimatePresence>
          {selectedSalon && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-50 bg-black/50 flex items-end" onClick={() => setSelectedSalon(null)}>
              <motion.div
                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                className="w-full bg-white rounded-t-[28px] p-6 pb-8"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-10 h-1.5 bg-gray-200 rounded-full mx-auto mb-5" />
                <div className="flex items-center gap-3">
                  <img src={selectedSalon.photo} alt="" className="w-12 h-12 object-cover rounded-xl" />
                  <div>
                    <h3 className="text-[18px] font-extrabold" style={{ fontFamily: theme.fonts.montserrat }}>{selectedSalon.name}</h3>
                    <p className="text-gray-500 text-[13px]">SalonGeneralWidget · salonRef: '{selectedSalon.reference}'</p>
                  </div>
                </div>
                <p className="mt-4 text-[14px] text-gray-600 leading-relaxed">Accès autorisé ✅ — envoie-moi le code de <b>SalonGeneralWidget</b> et je branche ce salon dessus.</p>
                <button onClick={() => setSelectedSalon(null)} className="mt-5 w-full h-[48px] rounded-xl text-white font-bold" style={{ background: theme.colors.primary }}>{t('Fermer')}</button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── SettingWidget (/setting) ── */}
        <AnimatePresence>
          {settings && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }}
              transition={{ opacity: { duration: 0.19 }, y: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
              className="absolute inset-0 z-[41]"
            >
              <SettingPage
                onBack={() => setSettings(false)}
                onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
                onOpenSheet={(name) => (name === 'DeviceInfo' ? setDeviceInfo(true) : setRouteSheet(name))}
                themeMode={themeMode}
                onChangeTheme={changeTheme}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── DeviceInfoWidget (/device-info) ── */}
        <AnimatePresence>
          {deviceInfo && (
            <motion.div
              key="device-info"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }}
              transition={{ opacity: { duration: 0.19 }, y: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
              className="absolute inset-0 z-[44]"
            >
              <DeviceInfoPage
                onBack={() => setDeviceInfo(false)}
                onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── NotificationWidget (/notifications) ── */}
        <AnimatePresence>
          {notifications && (
            <motion.div
              key="notifications"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }}
              transition={{ opacity: { duration: 0.19 }, y: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
              className="absolute inset-0 z-[41]"
            >
              <NotificationPage
                onBack={() => setNotifications(false)}
                onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── AllCollectionsWidget (/allCollections) ── */}
        <AnimatePresence>
          {allCollections && (
            <motion.div
              key="all-collections"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }}
              transition={{ opacity: { duration: 0.19 }, y: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
              className="absolute inset-0 z-[41]"
            >
              <AllCollectionsPage
                onBack={() => setAllCollections(false)}
                onOpen={(card) => {
                  if (card.key === 'emulator') setEmulatorList(true)
                  else setRouteSheet(card.route)
                }}
                onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── EmulatorListeWidget (/emulatorListe) ── */}
        <AnimatePresence>
          {emulatorList && (
            <motion.div
              key="emulator-list"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }}
              transition={{ opacity: { duration: 0.19 }, y: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
              className="absolute inset-0 z-[44]"
            >
              <EmulatorListePage
                onBack={() => setEmulatorList(false)}
                onOpenEmulator={(record) => setSelectedEmulator(record)}
                onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── EmulatorDownloadWidget (/emulatorDownload?emulatorRef=…) ── */}
        <AnimatePresence>
          {selectedEmulator && (
            <motion.div
              key={`emulator-download-${selectedEmulator.id || selectedEmulator.reference}`}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }}
              transition={{ opacity: { duration: 0.19 }, y: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
              className="absolute inset-0 z-[46]"
            >
              <EmulatorDownloadPage
                emulator={selectedEmulator}
                onBack={() => setSelectedEmulator(null)}
                onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── GameCollectionWidget (/NSwitchCollection?collection=…) ── */}
        <AnimatePresence>
          {collectionPage && (
            <motion.div
              key={`collection-${collectionPage}`}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }}
              transition={{ opacity: { duration: 0.19 }, y: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
              className="absolute inset-0 z-[41]"
            >
              <GameCollectionPage
                collection={collectionPage}
                onBack={() => setCollectionPage(null)}
                onOpenGame={(g) => setSelectedGame(g)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── GamesDetailWidget (/gamesDetail?gameRef=…) ── */}
        <AnimatePresence>
          {selectedGame && (
            <motion.div
              key="games-detail"
              initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 z-[42]"
            >
              <GamesDetailPage
                game={selectedGame}
                onBack={() => setSelectedGame(null)}
                onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
                onOpenDownload={() => setDownloadGame(selectedGame)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── GamesDownloadWidget (/gamesDownload?gameRef=…) ── */}
        <AnimatePresence>
          {downloadGame && (
            <motion.div
              key="games-download"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }}
              transition={{ opacity: { duration: 0.19 }, y: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
              className="absolute inset-0 z-[43]"
            >
              <GamesDownloadPage
                game={downloadGame}
                onBack={() => setDownloadGame(null)}
                onShowSnack={(msg, bg, ms) => showToast(msg, bg, ms)}
              />
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  )
}
