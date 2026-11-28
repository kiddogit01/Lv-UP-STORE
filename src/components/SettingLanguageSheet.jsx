import { MIcon } from './MaterialIcon.jsx'
import { LANGUAGES, setAppLanguage, useLanguage } from '../i18n.js'
import { theme } from '../theme.js'
import { useSettingLanguageModel } from '../models/SettingLanguageModel.js'
import { t } from '../i18n.js'

// ═══════════════════════════════════════════════════════════════
//  SettingLanguageWidget — bottom sheet (showModalBottomSheet)
//  Container h400, primaryBackground, radius haut 16
//  En-tête h80 (icône + « Langue » + poignée tertiary 100×7)
//  puis une carte h70 par langue (bordure primary si sélectionnée)
// ═══════════════════════════════════════════════════════════════

export default function SettingLanguageSheet({ onClose }) {
  // SettingLanguageModel (setting_language_model.dart) : modèle vide → aucun état
  useSettingLanguageModel()

  const lang = useLanguage()

  return (
    <div
      className="w-full flex flex-col"
      style={{
        height: 400,
        background: theme.colors.primaryBackground,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
      }}
    >
      {/* ─── En-tête h80 ─── */}
      <div className="relative shrink-0" style={{ height: 80 }}>
        <div className="absolute inset-0 flex items-center justify-center" style={{ gap: 5 }}>
          <MIcon name="language" variant="sharp" size={24} color={theme.colors.primaryText} />
          <span
            className="text-[20px] font-bold"
            style={{ fontFamily: theme.fonts.montserrat, color: theme.colors.primaryText }}
          >
            {t('Langue')}
          </span>
        </div>
        {/* Poignée 100×7 tertiary — ferme le sheet */}
        <div className="absolute left-0 right-0 flex justify-center" style={{ top: 10 }}>
          <button
            onClick={onClose}
            aria-label="Fermer"
            style={{ width: 100, height: 7, background: theme.colors.tertiary, borderRadius: 12 }}
          />
        </div>
      </div>

      {/* ─── Cartes de langue ─── */}
      <div className="flex flex-col" style={{ gap: 5 }}>
        {LANGUAGES.map((l) => {
          const active = lang === l.code
          return (
            <div key={l.code} style={{ padding: '0 12px 10px' }}>
              <button
                onClick={() => setAppLanguage(l.code)}
                className="w-full flex items-center justify-between"
                style={{
                  height: 70,
                  background: theme.colors.secondaryBackground,
                  borderRadius: 16,
                  border: `1px solid ${active ? theme.colors.primary : 'transparent'}`,
                  padding: 12,
                }}
              >
                <span className="flex items-center" style={{ gap: 5 }}>
                  <span
                    className="text-[18px] font-bold"
                    style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}
                  >
                    {l.flag}
                  </span>
                  <span
                    className="text-[16px] font-bold"
                    style={{ fontFamily: theme.fonts.secondary, color: theme.colors.primaryText }}
                  >
                    {l.label}
                  </span>
                </span>
                {active && <MIcon name="check" size={22} color={theme.colors.primary} />}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
