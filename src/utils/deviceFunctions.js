// ─────────────────────────────────────────────────────────────
//  Équivalents React des custom functions du Dart
//    functions.deviceCpuGradientColor(cpu, isEnd)
//    functions.formatRefreshRate(double)
// ─────────────────────────────────────────────────────────────
// ── functions.deviceCpuGradientColor(deviceCpu, isEnd) ───────
//  Dégradé du container 140×140 (Icons.memory + nom du CPU).
//  ⚠️ La fonction Dart d'origine n'a pas encore été fournie : en
//  attendant, on utilise le bleu de l'application (primary), qui est
//  la couleur d'identité du widget. Dès que tu m'envoies le code de
//  `deviceCpuGradientColor`, je remplace ce bloc tel quel.
import { theme } from '../theme.js'

/** Éclaircit / assombrit un #RRGGBB (k > 0 → vers le noir) */
function shade(hex, k) {
  const h = String(hex).replace('#', '')
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const num = parseInt(n, 16)
  const r = Math.round(((num >> 16) & 255) * (1 - k))
  const g = Math.round(((num >> 8) & 255) * (1 - k))
  const b = Math.round((num & 255) * (1 - k))
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`
}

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

/** functions.deviceCpuGradientColor(cpu, isEnd) — lu au rendu (suit le thème) */
export function deviceCpuGradientColor(cpu, isEnd = false) {
  const base = theme.colors.primary            // #0090FF (clair et sombre)
  return isEnd ? shade(base, 0.42) : base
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
