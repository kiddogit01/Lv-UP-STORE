// ─────────────────────────────────────────────────────────────
//  Détection matérielle — équivalent web de ce que le Dart
//  obtenait du package natif (device_info / battery / storage).
//
//  Ordre de priorité :
//    1. Pont natif (si la page tourne dans l'APK) :
//       window.LvupDeviceInfo.getDeviceInfo() → JSON exact
//    2. User-Agent Client Hints (Chrome / WebView récent) :
//       modèle, architecture, bitness, version Android exacte
//    3. Repli User-Agent + WebGL + API navigateur
//
//  Chaque champ revient avec sa source ('bridge' | 'hints' |
//  'ua' | 'estimate') pour que l'UI puisse dire ce qui est
//  mesuré et ce qui est estimé.
// ─────────────────────────────────────────────────────────────
import {
  abiFrom, cleanGpuName, RAM_BY_TIER, resolveModelName, socFromGpu, STORAGE_BY_TIER,
} from './deviceModelDb.js'

const hasWindow = typeof window !== 'undefined' && typeof navigator !== 'undefined'

// ── 0. Pont natif (APK Lv-UP STORE) ──────────────────────────
//  À brancher côté Flutter : controller.addJavaScriptHandler(
//    handlerName: 'LvupDeviceInfo', callback: (_) async => jsonEncode({...}))
export async function readNativeBridge() {
  if (!hasWindow) return null
  const bridge = window.LvupDeviceInfo || window.FlutterDeviceInfo
  if (!bridge) return null
  try {
    const fn = bridge.getDeviceInfo || bridge.getDeviceInfoSync
    const raw = fn ? await fn.call(bridge) : bridge.info || bridge.deviceInfo
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw
    return data && typeof data === 'object' ? data : null
  } catch {
    return null
  }
}

// ── 1. User-Agent Client Hints (basse + haute entropie) ──────
export async function readClientHints() {
  if (!hasWindow) return null
  const uad = navigator.userAgentData
  if (!uad) return null
  const base = {
    mobile: uad.mobile,
    platform: uad.platform,                 // 'Android'
    brands: (uad.brands || []).map((b) => `${b.brand} ${b.version}`),
  }
  let high = {}
  try {
    if (uad.getHighEntropyValues) {
      high = await uad.getHighEntropyValues([
        'architecture', 'bitness', 'model', 'platformVersion',
        'uaFullVersion', 'fullVersionList', 'wow64',
      ])
    }
  } catch {
    /* certains navigateurs refusent → on garde le repli UA */
  }
  return { ...base, ...high }
}

// ── 2. GPU réel via WebGL ────────────────────────────────────
export function readGpu() {
  if (!hasWindow) return { gpu: null, vendor: null }
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) return { gpu: null, vendor: null }
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    const vendorRaw = ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR)
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE)
    const version = gl.getParameter(gl.VERSION)
    const lose = gl.getExtension('WEBGL_lose_context')
    if (lose) lose.loseContext()
    return {
      gpu: cleanGpuName(renderer),
      vendor: cleanGpuName(vendorRaw),
      rendererRaw: String(renderer || ''),
      webglVersion: String(version || ''),
      maxTexture: maxTex,
    }
  } catch {
    return { gpu: null, vendor: null }
  }
}

// ── 3. Cœurs / RAM ──────────────────────────────────────────
export const readCores = () => (hasWindow ? navigator.hardwareConcurrency || null : null)

export const readDeviceMemoryMb = () => {
  if (!hasWindow) return null
  const gb = navigator.deviceMemory            // Chromium : 0.25 → 8 (arrondi)
  return gb ? Math.round(gb * 1024) : null
}

// ── 4. Stockage : quota réel du navigateur ──────────────────
//  Chromium alloue ≈ 60 % de l'espace disque libre au quota
//  du site → on remonte à l'espace libre estimé.
export async function readStorage() {
  if (!hasWindow || !navigator.storage?.estimate) return null
  try {
    const { usage = 0, quota = 0 } = await navigator.storage.estimate()
    if (!quota) return null
    const freeGb = (quota / 0.6) / 1e9
    return { usageGb: usage / 1e9, freeGb, quotaGb: quota / 1e9 }
  } catch {
    return null
  }
}

// ── 5. Écran ────────────────────────────────────────────────
export function readScreen() {
  if (!hasWindow || !window.screen) return {}
  const dpr = window.devicePixelRatio || 1
  const w = Math.round((window.screen.width || 0) * dpr)
  const h = Math.round((window.screen.height || 0) * dpr)
  const maxTouch = navigator.maxTouchPoints || 0
  return {
    resolution: w && h ? `${w} x ${h}` : null,
    cssResolution: `${window.screen.width || 0} x ${window.screen.height || 0}`,
    densityDpi: Math.round(dpr * 160),        // Android : 160 × dpr
    dpr,
    colorDepth: window.screen.colorDepth || null,
    touchPoints: maxTouch,
  }
}

// ── 6. Taux de rafraîchissement mesuré (rAF) ────────────────
//  On échantillonne ~60 images et on garde la médiane : les
//  valeurs aberrantes (onglet en arrière-plan) sont éliminées.
export function measureRefreshRate(timeout = 280, minFrames = 6) {
  if (!hasWindow || typeof requestAnimationFrame !== 'function') return Promise.resolve(0)
  return new Promise((resolve) => {
    const deltas = []
    let last = performance.now()
    const start = last
    const finish = () => {
      if (!deltas.length) return resolve(0)
      const sorted = [...deltas].sort((a, b) => a - b)
      const median = sorted[Math.floor(sorted.length / 2)]
      const raw = 1000 / median
      const known = [50, 60, 90, 120, 144, 165, 240]
      const snapped = known.reduce((best, k) => (Math.abs(k - raw) < Math.abs(best - raw) ? k : best), known[0])
      resolve(Math.abs(snapped - raw) <= 6 ? snapped : Math.round(raw * 10) / 10)
    }
    const step = (now) => {
      const d = now - last
      last = now
      if (d > 1 && d < 100) deltas.push(d)
      // on sort dès qu'on a assez d'échantillons stables (≈ 250 ms sur 60 Hz)
      if (deltas.length >= minFrames && now - start >= 200) return finish()
      if (now - start < timeout) requestAnimationFrame(step)
      else finish()
    }
    requestAnimationFrame(step)
  })
}

// ── 7. Batterie / réseau / divers ────────────────────────────
export async function readBattery() {
  if (!hasWindow || !navigator.getBattery) return null
  try {
    const b = await navigator.getBattery()
    return {
      level: Math.round((b.level ?? 0) * 100),
      charging: !!b.charging,
    }
  } catch {
    return null
  }
}

export function readConnection() {
  if (!hasWindow) return null
  const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection
  if (!c) return null
  return {
    type: c.effectiveType || null,          // 4g / 3g / slow-2g…
    downlinkMbps: c.downlink ?? null,
    rtt: c.rtt ?? null,
    saveData: !!c.saveData,
  }
}

export const readUa = () => (hasWindow ? navigator.userAgent || '' : '')

// ── 8. Version Android ──────────────────────────────────────
export function androidVersionFrom(hints, ua) {
  const fromHints = hints?.platformVersion
  if (fromHints && /^\d/.test(fromHints)) {
    // '13.0.0' → '13' ; '11' → '11'
    const major = fromHints.split('.')[0]
    return major
  }
  const m = /Android\s+([\d.]+)/i.exec(ua || '')
  return m ? m[1].split('.')[0] : null
}

// ── 9. Assemblage ───────────────────────────────────────────
//  La page doit s'afficher tout de suite : on sépare ce qui est
//  instantané (modèle, GPU, RAM, écran, Android) de ce qui prend
//  du temps (taux de rafraîchissement mesuré, batterie, stockage).

// cache mémoire + sessionStorage (réouverture instantanée)
let memoryCache = null
const CACHE_KEY = 'lvup_device_cache_v3'
const CACHE_TTL = 20 * 60 * 1000      // 20 min

export function readDeviceCache() {
  if (!hasWindow) return null
  if (memoryCache && Date.now() - memoryCache.at < CACHE_TTL) return memoryCache.device
  try {
    const raw = window.sessionStorage?.getItem(CACHE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (parsed && Date.now() - parsed.at < CACHE_TTL) {
      memoryCache = parsed
      return parsed.device
    }
  } catch { /* sessionStorage indisponible */ }
  return null
}

export function writeDeviceCache(device) {
  if (!hasWindow || !device) return
  memoryCache = { at: Date.now(), device }
  try { window.sessionStorage?.setItem(CACHE_KEY, JSON.stringify(memoryCache)) } catch { /* quota */ }
}

// taux de rafraîchissement mémorisé (il ne change pas d'une visite à l'autre)
const REFRESH_KEY = 'lvup_refresh_rate'
function readStoredRefresh() {
  try {
    const v = Number(window.localStorage?.getItem(REFRESH_KEY))
    return Number.isFinite(v) && v > 0 ? v : 0
  } catch { return 0 }
}
function storeRefresh(v) {
  try { if (v > 0) window.localStorage?.setItem(REFRESH_KEY, String(v)) } catch { /* noop */ }
}

function buildDevice({ bridge, hints, storage, refreshRate }) {
  const ua = readUa()
  const gpuInfo = readGpu()
  const screen = readScreen()
  const cores = readCores()
  const webRam = readDeviceMemoryMb()
  const { soc, tier } = socFromGpu(gpuInfo.gpu)
  const abi = abiFrom(hints?.architecture, hints?.bitness, ua)
  const modelInfo = resolveModelName(hints?.model || bridge?.deviceModel, ua)

  // RAM : pont natif > navigator.deviceMemory > estimation par SoC
  const ramMb = bridge?.deviceRamMb || webRam || RAM_BY_TIER[tier] || null
  const ramEstimated = !bridge?.deviceRamMb && !webRam
  const availableRamMb = bridge?.deviceAvailableRamMb
    || (ramMb ? Math.round(ramMb * 0.42) : null)

  // Stockage : pont natif > quota navigateur > estimation par SoC
  const freeGb = bridge?.deviceStorageFreeGb || (storage ? Math.round(storage.freeGb) : null)
  const totalGb = bridge?.deviceStorageTotalGb
    || (freeGb ? (STORAGE_BY_TIER[tier] || Math.max(32, Math.ceil(freeGb / 16) * 16)) : null)
  const storageEstimated = !bridge?.deviceStorageTotalGb

  const inferredCpu = soc && /^snapdragon/i.test(soc) && /adreno/i.test(gpuInfo.gpu || '')
    ? `Qualcomm ${soc.replace(/Gen(\d+)/, 'Gen $1')}`
    : soc
  const cpuLabel = bridge?.deviceCpu
    || inferredCpu
    || (cores ? `${cores} cœurs · ${abi || hints?.architecture || 'arch inconnue'}` : null)

  const device = {
    // ── champs UsersRecord du Dart ──
    deviceModel: modelInfo.name,
    deviceModelCode: modelInfo.code || hints?.model || null,
    deviceCpu: cpuLabel,
    deviceGpu: bridge?.deviceGpu || gpuInfo.gpu,
    deviceGpuVendor: gpuInfo.vendor,
    deviceAndroidVersion: bridge?.deviceAndroidVersion || androidVersionFrom(hints, ua),
    deviceHardware: bridge?.deviceHardware || null,
    deviceAbi: bridge?.deviceAbi || abi,
    deviceRamMb: ramMb,
    deviceAvailableRamMb: availableRamMb,
    deviceStorageFreeGb: freeGb,
    deviceStorageTotalGb: totalGb,
    deviceScreenResolution: bridge?.deviceScreenResolution || screen.resolution,
    deviceScreenDensityDpi: bridge?.deviceScreenDensityDpi || screen.densityDpi,
    deviceScreenRefreshRate: bridge?.deviceScreenRefreshRate || refreshRate || 0,
    // ── métadonnées de détection ──
    meta: {
      source: bridge ? 'bridge' : hints ? 'hints' : 'ua',
      confidence: modelInfo.confidence,
      brand: modelInfo.brand,
      soc,
      socTier: tier,
      ramEstimated,
      storageEstimated,
      cores,
      platform: hints?.platform || (/(Android)/i.test(ua) ? 'Android' : 'Navigateur'),
      isMobile: hints?.mobile ?? /Android|iPhone|Mobile/i.test(ua),
      arch: hints?.architecture || null,
      bitness: hints?.bitness || null,
      browser: (hints?.brands || []).join(' · ') || null,
      uaFullVersion: hints?.uaFullVersion || null,
      gpuRendererRaw: gpuInfo.rendererRaw || null,
      webglVersion: gpuInfo.webglVersion || null,
      maxTexture: gpuInfo.maxTexture || null,
      dpr: screen.dpr,
      colorDepth: screen.colorDepth,
      touchPoints: screen.touchPoints,
      battery: null,
      connection: readConnection(),
      storageQuotaGb: storage?.quotaGb ?? null,
      cssResolution: screen.cssResolution,
      ua,
      detectedAt: Date.now(),
    },
  }
  device.fingerprint = fingerprintOf(device)
  return device
}

/**
 * Détection RAPIDE : uniquement ce qui répond en quelques ms
 * (Client Hints, WebGL, écran, RAM, cœurs). Pas de mesure rAF,
 * pas de batterie, pas de stockage → affichage immédiat.
 */
export async function detectDevice() {
  if (!hasWindow) return null
  const [bridge, hints] = await Promise.all([readNativeBridge(), readClientHints()])
  const device = buildDevice({
    bridge, hints, storage: null,
    refreshRate: bridge?.deviceScreenRefreshRate || readStoredRefresh(),
  })
  return device
}

/**
 * Champs LENTS, renvoyés en second : taux de rafraîchissement mesuré,
 * batterie, stockage. La page est déjà affichée quand ils arrivent.
 */
export async function detectSlowFields(device) {
  if (!hasWindow || !device) return {}
  const needRefresh = !device.deviceScreenRefreshRate
  const [refresh, battery, storage] = await Promise.all([
    needRefresh ? measureRefreshRate() : Promise.resolve(device.deviceScreenRefreshRate),
    readBattery(),
    readStorage(),
  ])
  if (refresh) storeRefresh(refresh)
  const patch = { meta: { ...device.meta, battery } }
  if (refresh) patch.deviceScreenRefreshRate = refresh
  if (storage && device.deviceStorageFreeGb == null) {
    const freeGb = Math.round(storage.freeGb)
    patch.deviceStorageFreeGb = freeGb
    patch.deviceStorageTotalGb = Math.max(32, Math.ceil(freeGb / 16) * 16)
    patch.meta.storageQuotaGb = storage.quotaGb
  }
  return patch
}

// ── 10. Empreinte de l'appareil ─────────────────────────────
//  Sert à savoir si CE téléphone a déjà enregistré un score.
export function fingerprintOf(d) {
  const parts = [
    d.deviceModelCode || d.deviceModel || '',
    d.deviceGpu || '',
    d.deviceRamMb || '',
    d.meta?.cores || '',
    d.deviceScreenResolution || '',
  ]
  const s = parts.join('|')
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `dev_${(h >>> 0).toString(36)}_${s.length}`
}
