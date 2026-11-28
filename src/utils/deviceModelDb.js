// ─────────────────────────────────────────────────────────────
//  Base de connaissance matérielle (détection Android / web)
//
//  Le Dart lisait device_model / device_cpu … déjà remplis sur le
//  téléphone (via un package natif). Dans le navigateur ou la
//  WebView, plus rien n'est « donné » : on reconstruit ces valeurs
//  à partir de ce que la plateforme expose réellement :
//    • User-Agent Client Hints (navigator.userAgentData) → modèle,
//      architecture, bitness, version Android exacte
//    • WebGL (WEBGL_debug_renderer_info) → nom réel du GPU
//    • navigator.hardwareConcurrency / deviceMemory
//    • storage.estimate() / screen / devicePixelRatio / rAF
//
//  Ce fichier contient les tables de correspondance :
//    GPU → SoC, SoC → RAM typique, code modèle → nom commercial.
//  Chaque valeur déduite est marquée « estimée » dans l'interface.
// ─────────────────────────────────────────────────────────────

// ── 1. GPU → SoC (Snapdragon / Exynos / Dimensity / Kirin) ────
//    tier : 1 (entrée de gamme) … 5 (flagship)
export const GPU_SOC = [
  { re: /adreno\s*(?:\(tm\)\s*)?750/i, soc: 'Snapdragon 8 Gen 3', tier: 5 },
  { re: /adreno\s*(?:\(tm\)\s*)?740/i, soc: 'Snapdragon 8 Gen 2', tier: 5 },
  { re: /adreno\s*(?:\(tm\)\s*)?730/i, soc: 'Snapdragon 8 Gen 1', tier: 5 },
  { re: /adreno\s*(?:\(tm\)\s*)?660/i, soc: 'Snapdragon 870 / 860', tier: 4 },
  { re: /adreno\s*(?:\(tm\)\s*)?650/i, soc: 'Snapdragon 855 / 778G', tier: 4 },
  { re: /adreno\s*(?:\(tm\)\s*)?642/i, soc: 'Snapdragon 8 Gen 1 (Adreno 642L)', tier: 4 },
  { re: /adreno\s*(?:\(tm\)\s*)?640/i, soc: 'Snapdragon 7 Gen 1 / 778G', tier: 4 },
  { re: /adreno\s*(?:\(tm\)\s*)?630/i, soc: 'Snapdragon 765G / 750G', tier: 3 },
  { re: /adreno\s*(?:\(tm\)\s*)?620/i, soc: 'Snapdragon 690 / 4 Gen 1', tier: 3 },
  { re: /adreno\s*(?:\(tm\)\s*)?619/i, soc: 'Snapdragon 695 / 662', tier: 3 },
  { re: /adreno\s*(?:\(tm\)\s*)?618/i, soc: 'Snapdragon 665 / 675', tier: 2 },
  { re: /adreno\s*(?:\(tm\)\s*)?610/i, soc: 'Snapdragon 665 / 460', tier: 2 },
  { re: /adreno\s*(?:\(tm\)\s*)?530/i, soc: 'Snapdragon 439 / 429', tier: 1 },
  { re: /adreno\s*(?:\(tm\)\s*)?506/i, soc: 'Snapdragon 215 / 425', tier: 1 },
  { re: /mali[- ]?g715/i, soc: 'Exynos 2200 / Dimensity 9000', tier: 5 },
  { re: /mali[- ]?g710/i, soc: 'Exynos 2100 / Dimensity 1200', tier: 4 },
  { re: /mali[- ]?g78/i, soc: 'Exynos 2100 / Dimensity 1200', tier: 4 },
  { re: /mali[- ]?g77/i, soc: 'Exynos 990 / Dimensity 1000', tier: 3 },
  { re: /mali[- ]?g76/i, soc: 'Helio G95 / Exynos 980', tier: 3 },
  { re: /mali[- ]?g68/i, soc: 'Dimensity 700 / 810', tier: 2 },
  { re: /mali[- ]?g57/i, soc: 'Helio G85 / G70', tier: 2 },
  { re: /mali[- ]?g52/i, soc: 'Helio G80 / G35 / Exynos 850', tier: 1 },
  { re: /mali[- ]?t\d{3}/i, soc: 'SoC MediaTek (Mali-T)', tier: 1 },
  { re: /powervr\s*gm?e?\s*\d+/i, soc: 'PowerVR (série moyenne)', tier: 2 },
  { re: /powervr/i, soc: 'PowerVR', tier: 1 },
  { re: /kirin/i, soc: 'HiSilicon Kirin', tier: 3 },
  { re: /xclipse/i, soc: 'Exynos (Xclipse, AMD RDNA)', tier: 4 },
  // Desktop / web confirmé (utile pour tester depuis un PC)
  { re: /apple m\d|apple gpu/i, soc: 'Apple Silicon', tier: 5 },
  { re: /(geforce|radeon|intel.*(iris|arc|uhd)|nvidia)/i, soc: 'GPU desktop (navigateur)', tier: 4 },
]

// ── 2. RAM typique selon le tier (utilisée seulement si le
//        navigateur ne renseigne pas navigator.deviceMemory) ───
export const RAM_BY_TIER = { 1: 2048, 2: 3072, 3: 4096, 4: 6144, 5: 8192 }
export const STORAGE_BY_TIER = { 1: 32, 2: 64, 3: 128, 4: 128, 5: 256 }

// ── 3. Code modèle → nom commercial (sélection vérifiée) ──────
const M = (re, name, brand) => ({ re, name, brand })
export const MODELS = [
  // Samsung Galaxy S
  M(/^sm-g991/i, 'Galaxy S21 5G', 'Samsung'),
  M(/^sm-g996/i, 'Galaxy S21+ 5G', 'Samsung'),
  M(/^sm-g998/i, 'Galaxy S21 Ultra 5G', 'Samsung'),
  M(/^sm-g780/i, 'Galaxy S20 FE', 'Samsung'),
  M(/^sm-s901/i, 'Galaxy S22', 'Samsung'),
  M(/^sm-s906/i, 'Galaxy S22+', 'Samsung'),
  M(/^sm-s908/i, 'Galaxy S22 Ultra', 'Samsung'),
  M(/^sm-s911/i, 'Galaxy S23', 'Samsung'),
  M(/^sm-s916/i, 'Galaxy S23+', 'Samsung'),
  M(/^sm-s918/i, 'Galaxy S23 Ultra', 'Samsung'),
  M(/^sm-s921/i, 'Galaxy S24', 'Samsung'),
  M(/^sm-s928/i, 'Galaxy S24 Ultra', 'Samsung'),
  // Samsung Galaxy A / M
  M(/^sm-a515/i, 'Galaxy A51', 'Samsung'),
  M(/^sm-a525/i, 'Galaxy A52', 'Samsung'),
  M(/^sm-a536/i, 'Galaxy A53 5G', 'Samsung'),
  M(/^sm-a546/i, 'Galaxy A54 5G', 'Samsung'),
  M(/^sm-a135/i, 'Galaxy A13', 'Samsung'),
  M(/^sm-a145/i, 'Galaxy A14', 'Samsung'),
  M(/^sm-a047/i, 'Galaxy A04s', 'Samsung'),
  M(/^sm-a226/i, 'Galaxy A22 5G', 'Samsung'),
  M(/^sm-m325/i, 'Galaxy M32', 'Samsung'),
  // Google
  M(/^pixel 8 pro/i, 'Pixel 8 Pro', 'Google'),
  M(/^pixel 8/i, 'Pixel 8', 'Google'),
  M(/^pixel 7 pro/i, 'Pixel 7 Pro', 'Google'),
  M(/^pixel 7/i, 'Pixel 7', 'Google'),
  M(/^pixel 6a/i, 'Pixel 6a', 'Google'),
  M(/^pixel 6/i, 'Pixel 6', 'Google'),
  // Infinix (très répandu en Afrique de l'Ouest)
  M(/^x6819/i, 'Infinix Note 12', 'Infinix'),
  M(/^x6821/i, 'Infinix Note 12 Pro', 'Infinix'),
  M(/^x6837/i, 'Infinix Note 30', 'Infinix'),
  M(/^x665/i, 'Infinix Smart 5', 'Infinix'),
  M(/^x6515/i, 'Infinix Smart 6', 'Infinix'),
  M(/^x657/i, 'Infinix Hot 10', 'Infinix'),
  M(/^x655/i, 'Infinix Hot 10 Play', 'Infinix'),
  // TECNO
  M(/^kc8/i, 'TECNO Spark 7', 'TECNO'),
  M(/^ke5/i, 'TECNO Spark 8', 'TECNO'),
  M(/^kf6/i, 'TECNO Spark 9', 'TECNO'),
  M(/^ki5/i, 'TECNO Spark 10', 'TECNO'),
  M(/^lj6/i, 'TECNO Spark 20', 'TECNO'),
  M(/^li6/i, 'TECNO Camon 20', 'TECNO'),
  // itel
  M(/^itel a6\d/i, 'itel A-series', 'itel'),
  M(/^itel p\d+/i, 'itel P-series', 'itel'),
  // Xiaomi / Redmi / POCO (codes courts)
  M(/^m2101k7/i, 'Redmi Note 10', 'Xiaomi'),
  M(/^m2102j20/i, 'Poco X3 Pro', 'Xiaomi'),
  M(/^2201117/i, 'Redmi Note 11', 'Xiaomi'),
  M(/^2310/i, 'Redmi Note 13', 'Xiaomi'),
  // OnePlus / Oppo / Realme / Huawei / Honor
  M(/^(le21|le2123)/i, 'OnePlus 9 Pro', 'OnePlus'),
  M(/^(dn2103)/i, 'OnePlus Nord 2', 'OnePlus'),
  M(/^cph2585$/i, 'OnePlus CPH2585', 'OnePlus'),
  M(/^cph2\d{3}/i, 'OPPO (série CPH)', 'OPPO'),
  M(/^rmx\d{4}/i, 'realme (série RMX)', 'realme'),
  M(/^(els-nx9|ele-l29)/i, 'Huawei P40', 'Huawei'),
  M(/^any-nx1/i, 'Honor 70', 'Honor'),
  M(/^xt2\d{3}/i, 'Motorola (série XT)', 'Motorola'),
]

const BRANDS = [
  'Samsung', 'Xiaomi', 'Redmi', 'POCO', 'OnePlus', 'OPPO', 'vivo', 'Vivo', 'realme',
  'Huawei', 'HONOR', 'Honor', 'Infinix', 'TECNO', 'itel', 'Nokia', 'Motorola', 'Google',
  'Sony', 'Asus', 'ZTE', 'Alcatel', 'Lenovo', 'Meizu', 'Blackview', 'Umidigi', 'Doogee',
]

/** SoC + tier déduits du nom de GPU */
export function socFromGpu(gpu) {
  if (!gpu) return { soc: null, tier: 0 }
  const hit = GPU_SOC.find((g) => g.re.test(gpu))
  return hit ? { soc: hit.soc, tier: hit.tier } : { soc: null, tier: 0 }
}

/** Marque déduite du modèle ou du User-Agent */
export function brandOf(model, ua = '') {
  if (model) {
    const direct = BRANDS.find((b) => new RegExp(`^${b}`, 'i').test(model))
    if (direct) return direct
    if (/^sm-/i.test(model)) return 'Samsung'
    if (/^pixel/i.test(model)) return 'Google'
    if (/^x\d{3,4}/i.test(model)) return 'Infinix'
    if (/^(kc|ke|kf|ki|lj|li|ck|ch|bd)\d/i.test(model)) return 'TECNO'
    if (/^rmx/i.test(model)) return 'realme'
    if (/^cph/i.test(model)) return 'OPPO'
    if (/^moto/i.test(model)) return 'Motorola'
    if (/^xt\d/i.test(model)) return 'Motorola'
    if (/^m2\d{3}/i.test(model)) return 'Xiaomi'
  }
  const inUa = BRANDS.find((b) => new RegExp(b, 'i').test(ua))
  return inUa || null
}

/**
 * Nom commercial du téléphone.
 * confidence : 'exact' (table) · 'brand' (marque + code) · 'unknown'
 */
export function resolveModelName(model, ua = '') {
  const raw = (model || '').trim()
  if (!raw) {
    const m = /\(Linux;\s*Android[^;]*;\s*([^;)]+?)\s*(?:Build|\))/i.exec(ua || '')
    if (m && m[1]) return resolveModelName(m[1], ua)
    return { name: null, brand: brandOf(null, ua), confidence: 'unknown' }
  }
  const hit = MODELS.find((x) => x.re.test(raw))
  if (hit) return { name: hit.name, brand: hit.brand, confidence: 'exact', code: raw }

  const brand = brandOf(raw, ua)
  // Le modèle est déjà un nom commercial (« Pixel 7 », « Infinix Note 12 »)
  const looksCommercial = /\s/.test(raw) && brand && new RegExp(`^${brand}`, 'i').test(raw)
  if (looksCommercial) return { name: raw, brand, confidence: 'exact', code: raw }
  if (brand) return { name: `${brand} ${raw}`, brand, confidence: 'brand', code: raw }
  return { name: raw, brand: null, confidence: 'brand', code: raw }
}

/** Nettoie une chaîne WebGL : « ANGLE (Qualcomm, Adreno (TM) 730, OpenGL ES 3.2) » → « Adreno 730 » */
export function cleanGpuName(renderer) {
  if (!renderer) return null
  let s = String(renderer)
  // ANGLE (vendor, GPU, backend)
  const angle = /ANGLE\s*\(([^,]+),\s*([^,]+),/.exec(s)
  const vendorQualifier = angle && /qualcomm/i.test(angle[1]) ? 'Qualcomm' : ''
  if (angle) s = angle[2]
  s = s
    .replace(/\((?:TM|R|C)\)/gi, '')
    .replace(/\bOpenGL(?: ES)?[^,)]*/gi, '')
    .replace(/\bDirect3D\d*\b/gi, '')
    .replace(/\bvs_\d+_\d+\s*ps_\d+_\d+/gi, '')
    .replace(/\bD3D\d*\b/gi, '')
    .replace(/\bVulkan\b.*$/i, '')
    .replace(/\bANGLE\b/gi, '')
    .replace(/[()]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[\s,]+$/g, '')
    .trim()
  // Adreno (TM) 730 → Adreno 730 ; Mali-G78 MP14 conservé
  s = s.replace(/adreno\s*/i, 'Adreno ').replace(/mali[-\s]*/i, 'Mali-')
  if (vendorQualifier && /^Adreno/i.test(s)) s = `${vendorQualifier} ${s}`
  return s || null
}

/** « arm » + « 64 » → « arm64-v8a » (ABI Android réelle) */
export function abiFrom(architecture, bitness, ua = '') {
  const a = (architecture || '').toLowerCase()
  const b = String(bitness || '')
  if (a.includes('arm')) return b === '32' ? 'armeabi-v7a' : 'arm64-v8a'
  if (a.includes('x86') || a.includes('x64')) return b === '32' ? 'x86' : 'x86_64'
  if (/aarch64|arm64/i.test(ua)) return 'arm64-v8a'
  if (/armv7|armeabi/i.test(ua)) return 'armeabi-v7a'
  return null
}
