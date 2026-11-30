// ─────────────────────────────────────────────────────────────
//  Équivalents React des custom functions du Dart
//    functions.deviceCpuGradientColor(cpu, isEnd)
//    functions.formatRefreshRate(double)
// ─────────────────────────────────────────────────────────────
// Couleurs recopiées à l'identique depuis
// lib/custom_code/functions/device_cpu_gradient_color.dart.

/** Gamme estimée (0…5) à partir du libellé CPU — utile si on colore par gamme */
export function cpuTier(cpu) {
  if (!cpu) return 0
  const s = String(cpu)
  if (/snapdragon\s*8\s*(gen\s*[1-9]|elite)|dimensity\s*9\d{3}|apple m\d|exynos\s*22\d\d/i.test(s)) return 5
  if (/snapdragon\s*(7\s*gen|8\s*gen|888|870|865|860)|dimensity\s*(8|9)\d{3}|exynos\s*21\d\d/i.test(s)) return 4
  if (/snapdragon\s*(6\s*gen|4\s*gen\s*2|7[0-9]\d|6[5-9]\d)|dimensity\s*7\d{3}|helio\s*g9\d/i.test(s)) return 3
  if (/snapdragon\s*(4|5)\d\d|helio\s*g\d{2}|dimensity\s*(6|7)\d\d|exynos\s*8\d\d/i.test(s)) return 2
  if (/snapdragon\s*(2|4)\d\d|helio\s*[aps]\d|unisoc|spreadtrum|mali-t/i.test(s)) return 1
  const cores = /\(?(\d+)\s*(?:cœurs|cores)/i.exec(s)
  if (cores) return Number(cores[1]) >= 8 ? 3 : Number(cores[1]) >= 6 ? 2 : 1
  return 0
}

/**
 * Équivalent de la fonction Dart deviceCpuGradientColor(cpu, end).
 * Snapdragon → rouge/orange ; Exynos → bleu-vert ; autres → bleu foncé.
 */
export function deviceCpuGradientColor(cpu, isEnd = false) {
  const name = String(cpu || '').toLowerCase()
  if (name.includes('snapdragon')) return isEnd ? '#FF8A3D' : '#E53935'
  if (name.includes('exynos')) return isEnd ? '#38BFA7' : '#087F8C'
  return isEnd ? '#0877C9' : '#123B68'
}

/** functions.formatRefreshRate(double) → '60' · '90' · '59.9' */
export function formatRefreshRate(value) {
  const v = Number(value)
  if (!Number.isFinite(v) || v <= 0) return '0'
  const rounded = Math.round(v)
  if (Math.abs(v - rounded) < 0.5) return String(rounded)
  return v.toFixed(1).replace('.0', '')
}

/** Affiche « ≈ » devant une valeur estimée (jamais pour une mesure réelle) */
export const approx = (value, estimated) => (value == null ? null : estimated ? `≈ ${value}` : `${value}`)

/** Lisibilité : 8192 → '8192' ; 128 → '128' (le Dart affiche des entiers) */
export const toInt = (v) => (v == null || v === '' ? null : Math.round(Number(v)))
