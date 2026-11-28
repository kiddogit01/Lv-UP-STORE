// ─────────────────────────────────────────────────────────────
//  THEME — valeurs réelles du thème FlutterFlow (capture du 28/11)
//  Fonts : Primary = Inter Tight · Secondary = Inter
//
//  Mode clair  = valeurs confirmées.
//  Mode sombre = PALETTE PROVISOIRE (déduite) en attendant les
//                valeurs du panneau « Dark mode » de FlutterFlow.
//  applyTheme() mute `theme.colors` : tous les composants lisent
//  le thème au moment du rendu → un simple re-render suffit.
// ─────────────────────────────────────────────────────────────

export const lightColors = {
  // ── Brand ──
  primary: '#0090FF',            // AppBar, dégradé haut, boutons
  secondary: '#9000FF',          // 2e couleur du dégradé avatar
  tertiary: '#EE8B60',           // niveau 5 (Admis)
  alternate: '#E5E7EB',          // carte « Autres »

  // ── Text & surfaces ──
  primaryText: '#111827',
  secondaryText: '#6B7280',
  primaryBackground: '#F3F4F6',
  secondaryBackground: '#FFFFFF',

  // ── Accents (À CONFIRMER — panneau « Accents » replié) ──
  accent1: '#E5E7EB',
  accent2: '#EE8B60',
  accent3: '#39D2C0',
  accent4: '#FFE8E8',

  // ── Status (À CONFIRMER — panneau « Status » replié) ──
  success: '#16A34A',
  warning: '#F9CF58',
  error: '#FF5964',
  info: '#FFFFFF',

  // ── Couleurs codées en dur dans les widgets Dart ──
  bannerOrange: '#E59100',
  bannerOrangeText: '#D89600',
}

// ⚠️ PROVISOIRE — remplace par les valeurs du thème sombre FlutterFlow
export const darkColors = {
  primary: '#0090FF',
  secondary: '#9000FF',
  tertiary: '#EE8B60',
  alternate: '#2A2F36',

  primaryText: '#F3F4F6',
  secondaryText: '#9CA3AF',
  primaryBackground: '#0F1417',
  secondaryBackground: '#1B2126',

  accent1: '#2A2F36',
  accent2: '#EE8B60',
  accent3: '#39D2C0',
  accent4: '#3A2024',

  success: '#16A34A',
  warning: '#F9CF58',
  error: '#FF5964',
  info: '#FFFFFF',

  bannerOrange: '#E59100',
  bannerOrangeText: '#D89600',
}

export const theme = {
  isDark: false,                 // mis à jour par applyTheme()
  colors: { ...lightColors },
  fonts: {
    primary: "'Inter Tight', sans-serif",     // FlutterFlow › Fonts › Primary
    secondary: "'Inter', sans-serif",         // FlutterFlow › Fonts › Secondary
    plusJakartaSans: "'Plus Jakarta Sans', sans-serif", // GoogleFonts.plusJakartaSans (Setting)
    outfit: "'Outfit', sans-serif",            // GoogleFonts.outfit (segments de thème)
    openSans: "'Open Sans', sans-serif",       // GoogleFonts.openSans (hardcodé dans les widgets)
    notoSansJp: "'Noto Sans JP', sans-serif",  // GoogleFonts.notoSansJp (textes JP / notices)
    robotoNative: "'Roboto', sans-serif",      // GoogleFonts.roboto (hardcodé)
    montserrat: "'Inter Tight', sans-serif",
    roboto: "'Inter', sans-serif",
    rubik: "'Inter Tight', sans-serif",
  },
}

/** Couleur de texte lisible sur un fond donné (SnackBar : fond info = blanc) */
export function readableOn(bg = '#FFFFFF') {
  const h = String(bg).trim().replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  if (!/^[0-9a-f]{6}$/i.test(full)) return '#FFFFFF'
  const n = parseInt(full, 16)
  const srgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const lum = 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2]
  // même seuil que le contraste WCAG sur fond clair (info #FFFFFF → #111827)
  return lum > 0.5 ? '#111827' : '#FFFFFF'
}

/**
 * Couleurs d'un SnackBar : fond demandé (souvent `info` = #FFFFFF) + texte lisible.
 * En thème sombre, un fond clair (info) devient la surface du thème pour rester
 * cohérent avec l'interface — le texte est recalculé en conséquence.
 */
export function snackBarColors(bg = '#FFFFFF') {
  const requested = bg && bg !== 'transparent' ? bg : theme.colors.secondaryBackground
  const isLightBg = readableOn(requested) === '#111827'
  const finalBg = isLightBg && theme.isDark ? theme.colors.secondaryBackground : requested
  return { bg: finalBg, fg: readableOn(finalBg) }
}

/** true si le thème effectif est sombre */
export function isDarkTheme(mode) {
  if (mode === 'dark') return true
  if (mode === 'light') return false
  return typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-color-scheme: dark)').matches === true
}

/**
 * Applique ThemeMode.system | light | dark (équivalent setDarkModeSetting).
 * Mute `theme.colors` + pose data-theme sur <html> (pour le fond de page).
 */
export function applyTheme(mode = 'system') {
  const dark = isDarkTheme(mode)
  theme.isDark = dark
  Object.assign(theme.colors, dark ? darkColors : lightColors)
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme.colors.primary)
  }
  return dark
}
