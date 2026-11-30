import { useState } from 'react'
import { motion } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { currentUser } from '../data/userData.js'
import { useSettingModel, presentPaywall } from '../models/SettingModel.js'
import { theme } from '../theme.js'
import { t } from '../i18n.js'

// ═══════════════════════════════════════════════════════════════
//  SettingWidget — route /setting
//  AppBar primary (70, elevation 2) : uniquement le bouton retour
//  Body : dégradé primary → primaryBackground, padding 12, gap 12
//    • « Interface » + sélecteur de thème (3 segments, alternate)
//    • Langue  · Supprimer les pubs (+ bouton Activer #E59100)
//    • « Gadget »   : Mon smartphone · Extraction
//    • « General »  : Support · Conditions · Inviter des amis
// ═══════════════════════════════════════════════════════════════

const openURL = (url) => window.open(url, '_blank', 'noopener,noreferrer')

const LEVEL_MSGS = { 1: 'Tu es déjà au niveau 1', 2: 'Tu es déjà au niveau 2', 3: 'Tu es déjà au niveau 3', 4: 'Tu es déjà au niveau 4', 5: 'tu es un admis !' }
const LEVEL_COLORS = { 1: '#16A34A', 2: '#6608AD', 3: '#AD7408', 4: '#0C6DB6', 5: '#EE8B60' }

const SHARE_TEXT = "Découvre la tout les outils gaming (jeux, emulatreurs, application, cloud gaming et bien d'autres...) sur Lv-UP STORE: https://play.google.com/store/apps/details?id=com.gamelvupstore"

export default function SettingPage({ onBack, onShowSnack, onOpenSheet, themeMode: themeModeProp, onChangeTheme }) {
  // SettingModel (setting_model.dart) : bool? niveau3
  const model = useSettingModel()

  // ThemeMode.system | light | dark — état de widget, piloté par App
  // (setDarkModeSetting(context, mode) change le thème de toute l'app)
  const [localMode, setLocalMode] = useState('system')
  const themeMode = themeModeProp ?? localMode
  const setThemeMode = (mode) => (onChangeTheme ? onChangeTheme(mode) : setLocalMode(mode))

  const level = currentUser.subcriptionLevel ?? 0

  // ── Bouton « Activer » : branchement exact du Dart ──
  const handleActivate = async () => {
    if (level >= 3) {
      onShowSnack(LEVEL_MSGS[level] || '', LEVEL_COLORS[level] || '#EE8B60', 4000)
      return
    }
    // _model.niveau3 = await revenue_cat_paywall.presentPaywall(
    //   offeringId: 'default3', requiredEntitlementId: 'lv3');
    const ok = await presentPaywall({ offeringId: 'default3', requiredEntitlementId: 'lv3' })
    model.setNiveau3(ok)

    if (ok) {
      // await currentUserReference.update(createUsersRecordData(...))
      const end = new Date(Date.now() + 30 * 24 * 3600 * 1000)
      currentUser.subscriptionRole = 'Maître'
      currentUser.subcriptionLevel = 3
      currentUser.subcriptionEndDat = end
      currentUser.subscriptionAds = true
      currentUser.adsSubscriptionEnDate = end
      currentUser.isEligibleForGlobalRank = true
      onShowSnack(t('Montée en niveau 3 réussie !'), theme.colors.success, 3000)
    } else {
      onShowSnack(t('Échec de montée en niveau 3'), theme.colors.error, 3000)
    }
  }

  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: 'Lv-UP STORE', text: SHARE_TEXT }); return }
      await navigator.clipboard.writeText(SHARE_TEXT)
      onShowSnack(t('Lien copié'), theme.colors.success, 3000)
    } catch { /* partage annulé */ }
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
          style={{ width: 40, height: 40, borderRadius: 8, background: theme.colors.primaryBackground, marginRight: 10 }}
        >
          <MIcon name="arrow_back" variant="rounded" size={25} color={theme.colors.primaryText} />
        </motion.button>
      </header>

      {/* ═══ Body ═══ */}
      <div
        className="flex-1 overflow-y-auto no-scrollbar"
        style={{ background: `linear-gradient(to bottom, ${theme.colors.primary} 0%, ${theme.colors.primaryBackground} 100%)` }}
      >
        <div className="p-3 flex flex-col" style={{ gap: 12 }}>

          {/* ── Interface ── */}
          <SectionLabel>{t('Interface')}</SectionLabel>

          {/* Sélecteur de thème : container alternate h60, padding 4 */}
          <div
            className="w-full relative"
            style={{
              height: 60,
              background: theme.colors.alternate,
              borderRadius: 12,
              border: `1px solid ${theme.colors.alternate}`,
              padding: 4,
            }}
          >
            <div className="flex h-full">
              {[
                { key: 'system', icon: 'brightness_auto', label: t('Mode auto') },
                { key: 'light', icon: 'wb_sunny', label: t('Mode clair') },
                { key: 'dark', icon: 'nightlight', label: t('Mode sombre') },
              ].map((m) => {
                const active = themeMode === m.key
                return (
                  <button
                    key={m.key}
                    onClick={() => setThemeMode(m.key)}
                    className="relative flex-1 flex items-center justify-center"
                    style={{ height: '100%', borderRadius: 10, border: `1px solid ${theme.colors.alternate}` }}
                  >
                    {/* surbrillance mobile : transition légèrement accélérée */}
                    {active && (
                      <motion.span
                        layoutId="theme-pill"
                        transition={{ duration: 0.45, ease: 'easeInOut' }}
                        className="absolute inset-0"
                        style={{ borderRadius: 10, background: theme.colors.secondaryBackground }}
                      />
                    )}
                    <span className="relative flex items-center" style={{ gap: 4 }}>
                      <MIcon
                        name={m.icon} variant="rounded" size={16}
                        color={active ? theme.colors.primaryText : theme.colors.secondaryText}
                      />
                      <span
                        className="text-[14px] font-medium whitespace-nowrap"
                        style={{
                          fontFamily: theme.fonts.outfit,
                          color: active ? theme.colors.primaryText : theme.colors.secondaryText,
                        }}
                      >
                        {m.label}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── Langue ── */}
          <NavRow
            icon={<MIcon name="language" variant="outlined" size={24} color={theme.colors.secondaryText} />}
            label={t('Langue')}
            onClick={() => onOpenSheet('SettingLanguage')}
          />

          {/* ── Supprimer les pubs ──
              ⚠️ Dans le Dart, cette ligne est enveloppée dans le MÊME InkWell que
              « Langue » → le tap ouvre le sélecteur de langue (bug d'origine reproduit). */}
          <NavRow
            icon={<span />}
            noIcon
            label={t('Supprimer les pubs')}
            sub={t('Paiement mensuel - 3.000 XOF')}
            onClick={() => onOpenSheet('SettingLanguage')}
            right={
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={(e) => { e.stopPropagation(); handleActivate() }}
                className="flex items-center justify-center text-[16px]"
                style={{
                  height: 40, padding: '0 16px', borderRadius: 8,
                  background: '#E59100', color: '#000',
                  fontFamily: theme.fonts.montserrat, fontWeight: 800,
                }}
              >
                {t('Activer')}
              </motion.button>
            }
          />

          {/* ── Gadget ── */}
          <SectionLabel>{t('Gadget')}</SectionLabel>

          <NavRow
            icon={<MIcon name="phone_iphone" size={24} color={theme.colors.secondaryText} />}
            label={t('Mon smartphone')}
            onClick={() => onOpenSheet('DeviceInfo')}
          />
          <NavRow
            icon={<MIcon name="folder" size={24} color={theme.colors.secondaryText} />}
            label={t('Extraction')}
            onClick={() => onOpenSheet('Extraction')}
          />

          {/* ── General ── */}
          <SectionLabel>{t('General')}</SectionLabel>

          <NavRow
            icon={<MIcon name="help_outline" variant="rounded" size={24} color={theme.colors.secondaryText} />}
            label={t('Support')}
            onClick={() => openURL('https://www.gamelvup.com/apps/lv-up-store')}
          />
          <NavRow
            icon={<MIcon name="privacy_tip" variant="rounded" size={24} color={theme.colors.secondaryText} />}
            label={t("Conditions d'utilisation")}
            onClick={() => openURL('https://www.gamelvup.com/legal/terms')}
          />
          <NavRow
            icon={<MIcon name="ios_share" size={24} color={theme.colors.secondaryText} />}
            label={t('Inviter des amis')}
            onClick={share}
          />
        </div>
      </div>
    </div>
  )
}

// ── Sous-composants ────────────────────────────────────────────

/** Label de section : labelLarge → PlusJakartaSans normal 16 secondaryText */
function SectionLabel({ children }) {
  return (
    <span
      className="text-[16px]"
      style={{ fontFamily: theme.fonts.plusJakartaSans, fontWeight: 400, color: theme.colors.secondaryText }}
    >
      {children}
    </span>
  )
}

/**
 * Ligne de réglage : h60, secondaryBackground, radius 12,
 * ombre blur 5 / #3416202A / offset (0,2), padding 8,
 * icône 24 secondaryText + libellé 16 (PlusJakartaSans 500) + chevron 18.
 */
function NavRow({ icon, label, sub, right, onClick, noIcon = false }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } }}
      className="w-full flex items-center text-left cursor-pointer"
      style={{
        height: 60,
        background: theme.colors.secondaryBackground,
        borderRadius: 12,
        boxShadow: '0 2px 5px rgba(22,32,42,.204)',
        padding: 8,
      }}
    >
      {!noIcon && icon}
      <div className="flex-1 min-w-0" style={{ paddingLeft: noIcon ? 0 : 12 }}>
        <p
          className="text-[16px] font-medium"
          style={{ fontFamily: theme.fonts.plusJakartaSans, color: theme.colors.primaryText }}
        >
          {label}
        </p>
        {sub && (
          <p
            className="text-[14px] font-medium"
            style={{ fontFamily: theme.fonts.secondary, color: theme.colors.secondaryText }}
          >
            {sub}
          </p>
        )}
      </div>
      {right || <MIcon name="arrow_forward_ios" variant="rounded" size={18} color={theme.colors.secondaryText} />}
    </div>
  )
}
