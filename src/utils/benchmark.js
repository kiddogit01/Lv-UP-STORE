// ─────────────────────────────────────────────────────────────
//  runDeviceBenchmark() — version web améliorée
//
//  Le Dart appelait l'action custom `runDeviceBenchmark()` qui
//  renvoyait un score unique (-1 = déjà enregistré, 0 = non
//  supporté). Ici on mesure réellement l'appareil, en 6 phases :
//
//    1. ALU      → entiers 32 bits (xorshift)        → op/s
//    2. FPU      → sinus / racines / flottants       → op/s
//    3. RAM      → copie de Float32Array 4 Mo        → Mo/s
//    4. HASH     → FNV-1a octet par étalement        → Mo/s
//    5. GPU      → shader WebGL (boucle de bruit)    → ops/s
//    6. FLUIDITÉ → images réelles par seconde (rAF)  → fps + jank
//
//  Améliorations par rapport à un simple chrono :
//    • chaque phase est mesurée 2 fois → on garde le meilleur
//    • budget de temps par phase (résultat stable, ~2 s au total)
//    • détection du throttling (2e passe ALU plus lente → pénalité)
//    • sous-scores normalisés sur une référence « milieu de gamme »
//    • empreinte appareil : un même téléphone ne peut pas gonfler
//      son score indéfiniment (seul un meilleur score écrase)
//    • historique local + version de benchmark (v3)
// ─────────────────────────────────────────────────────────────

export const BENCHMARK_VERSION = 3
const STORE_KEY = 'lvup_benchmark_v3'
const HISTORY_KEY = 'lvup_benchmark_history'

// Références « appareil milieu de gamme 2023 » → sous-score 100
const REF = {
  alu: 4.0e8,     // opérations entières / s   (≈ Snapdragon 6xx)
  fp: 4.0e7,      // opérations flottantes / s
  mem: 4000,      // Mo / s
  hash: 320,      // Mo / s
  gpu: 2.4e8,     // itérations de shader / s  (≈ Adreno 6xx)
  fps: 60,        // images / s
}
const WEIGHT = { alu: 0.22, fp: 0.18, mem: 0.16, hash: 0.09, gpu: 0.25, fps: 0.10 }
const SCALE = 6000   // sous-score total (≈100) → score affiché ≈ 600 000

const hasWindow = typeof window !== 'undefined'
const now = () => (hasWindow && performance?.now ? performance.now() : Date.now())
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// ─────────────────────────────────────────────────────────────
//  Phases CPU
// ─────────────────────────────────────────────────────────────
function phaseAlu(budgetMs = 190) {
  let ops = 0
  let x = 0x9e3779b9
  const t0 = now()
  while (now() - t0 < budgetMs) {
    for (let i = 0; i < 20000; i++) {
      x ^= x << 13; x ^= x >>> 17; x ^= x << 5
      x = (x + i) | 0
    }
    ops += 20000
  }
  return ops / ((now() - t0) / 1000)
}

function phaseFp(budgetMs = 190) {
  let ops = 0
  let acc = 0
  const t0 = now()
  while (now() - t0 < budgetMs) {
    for (let i = 1; i <= 6000; i++) {
      acc += Math.sin(i) * Math.cos(i / 3) + Math.sqrt(i) * 0.5
    }
    ops += 6000
  }
  if (!Number.isFinite(acc)) return 0
  return ops / ((now() - t0) / 1000)
}

function phaseMem(budgetMs = 170) {
  const N = 1 << 20                       // 1 M flottants = 4 Mo
  const src = new Float32Array(N)
  const dst = new Float32Array(N)
  for (let i = 0; i < N; i++) src[i] = i * 0.5
  let bytes = 0
  const t0 = now()
  while (now() - t0 < budgetMs) {
    dst.set(src)
    bytes += N * 4 * 2                    // lecture + écriture
  }
  const secs = (now() - t0) / 1000
  return (bytes / 1048576) / secs         // Mo/s
}

function phaseHash(budgetMs = 150) {
  const N = 1 << 20                        // 1 Mo
  const buf = new Uint8Array(N)
  for (let i = 0; i < N; i++) buf[i] = (i * 31) & 0xff
  let bytes = 0
  let h = 2166136261
  const t0 = now()
  while (now() - t0 < budgetMs) {
    for (let i = 0; i < N; i += 4) {
      h ^= buf[i]; h = Math.imul(h, 16777619)
      h &= 0xffffffff
    }
    bytes += N
  }
  if (h === 0x12345678) return 0           // garde-fou anti-élimination
  return (bytes / 1048576) / ((now() - t0) / 1000)
}

// ─────────────────────────────────────────────────────────────
//  Phase GPU (WebGL) — repli Canvas 2D
// ─────────────────────────────────────────────────────────────
const GPU_VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'
const GPU_FS = `
precision highp float;
uniform float uTime;
void main() {
  vec2 uv = gl_FragCoord.xy * 0.01 + uTime;
  float acc = 0.0;
  for (int i = 0; i < 64; i++) {
    float f = float(i) * 0.07;
    acc += sin(uv.x * f) * cos(uv.y * (f + 0.31)) + sqrt(abs(uv.x + uv.y + f));
  }
  float c = fract(acc * 0.01);
  gl_FragColor = vec4(c, c * 0.5, 1.0 - c, 1.0);
}`

async function phaseGpu(budgetMs = 420) {
  if (!hasWindow) return { gpuOps: 0, backend: 'none' }
  const SIZE = 256
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'high-performance' })
  if (!gl) return phaseGpu2d(budgetMs)

  const comp = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
  }
  const vs = comp(gl.VERTEX_SHADER, GPU_VS)
  const fs = comp(gl.FRAGMENT_SHADER, GPU_FS)
  if (!vs || !fs) return phaseGpu2d(budgetMs)
  const prog = gl.createProgram()
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return phaseGpu2d(budgetMs)
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const uTime = gl.getUniformLocation(prog, 'uTime')

  const opsPerFrame = SIZE * SIZE * 64        // 64 itérations par fragment
  const t0 = now()
  let frames = 0
  // Chaque frame est rendue puis lue (force l'exécution du shader)
  await new Promise((resolve) => {
    const tick = () => {
      gl.uniform1f(uTime, frames * 0.01)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
      frames++
      if (now() - t0 < budgetMs) requestAnimationFrame(tick)
      else resolve()
    }
    tick()
  })
  const secs = (now() - t0) / 1000
  const lose = gl.getExtension('WEBGL_lose_context')
  if (lose) lose.loseContext()
  return { gpuOps: (frames * opsPerFrame) / secs, backend: 'webgl' }
}

function phaseGpu2d(budgetMs = 300) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) return { gpuOps: 0, backend: 'none' }
  const t0 = now()
  let px = 0
  while (now() - t0 < budgetMs) {
    ctx.fillStyle = `hsl(${px % 360},70%,50%)`
    ctx.fillRect(0, 0, 512, 512)
    ctx.drawImage(canvas, 2, 2)
    px += 512 * 512
  }
  return { gpuOps: px / ((now() - t0) / 1000), backend: 'canvas2d' }
}

// ─────────────────────────────────────────────────────────────
//  Fluidité réelle
// ─────────────────────────────────────────────────────────────
async function phaseFps(durationMs = 700) {
  if (!hasWindow || typeof requestAnimationFrame !== 'function') return { fps: 0, jank: 0 }
  return new Promise((resolve) => {
    const deltas = []
    let last = now()
    const start = last
    let worst = 0
    const step = (t) => {
      const d = t - last
      last = t
      if (d > 0) { deltas.push(d); worst = Math.max(worst, d) }
      if (t - start < durationMs) requestAnimationFrame(step)
      else {
        const total = deltas.reduce((a, b) => a + b, 0) || 1
        deltas.sort((a, b) => a - b)
        const median = deltas[Math.floor(deltas.length / 2)] || 16.7
        const jank = deltas.filter((d) => d > median * 1.8).length / deltas.length
        resolve({ fps: 1000 / median, jank, frames: deltas.length, worst })
        void total
      }
    }
    requestAnimationFrame(step)
  })
}

// ─────────────────────────────────────────────────────────────
//  Score
// ─────────────────────────────────────────────────────────────
const sub = (measured, ref) => clamp((measured / ref) * 100, 0, 180)

export function computeScore(m) {
  const subs = {
    alu: Math.round(sub(m.alu, REF.alu)),
    fp: Math.round(sub(m.fp, REF.fp)),
    mem: Math.round(sub(m.mem, REF.mem)),
    hash: Math.round(sub(m.hash, REF.hash)),
    gpu: Math.round(sub(m.gpu, REF.gpu)),
    fps: Math.round(sub(m.fps, REF.fps)),
  }
  // Une phase indisponible (GPU absent, rAF bloqué…) ne doit pas
  // couler le score : on retire son poids et on renormalise le reste.
  const active = Object.keys(WEIGHT).filter((k) => subs[k] > 0)
  const weightSum = active.reduce((a, k) => a + WEIGHT[k], 0) || 1
  const total = active.reduce((a, k) => a + subs[k] * (WEIGHT[k] / weightSum), 0)
  const penalty = m.throttled ? 0.97 : 1
  return {
    score: Math.max(0, Math.round(total * SCALE * penalty)),
    subscores: subs,
    activePhases: active,
  }
}

// ─────────────────────────────────────────────────────────────
//  Stockage local (remplace les champs Firestore du Dart)
// ─────────────────────────────────────────────────────────────
export function getRecordedBenchmark(fingerprint) {
  if (!hasWindow || !fingerprint) return null
  try {
    const all = JSON.parse(window.localStorage.getItem(STORE_KEY) || '{}')
    return all[fingerprint] || null
  } catch {
    return null
  }
}

function saveBenchmark(fingerprint, record) {
  if (!hasWindow || !fingerprint) return
  try {
    const all = JSON.parse(window.localStorage.getItem(STORE_KEY) || '{}')
    all[fingerprint] = record
    window.localStorage.setItem(STORE_KEY, JSON.stringify(all))
    const hist = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]')
    hist.unshift(record)
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(hist.slice(0, 10)))
  } catch { /* quota dépassé → on continue sans persister */ }
}

export function getBenchmarkHistory() {
  if (!hasWindow) return []
  try {
    return JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]')
  } catch {
    return []
  }
}

// ─────────────────────────────────────────────────────────────
//  Entrée principale
//  Contrat repris du Dart :
//    • status 'already'  → équivalent -1 (appareil déjà classé)
//    • status 'unsupported' → équivalent 0
//    • status 'ok'       → score > 0
// ─────────────────────────────────────────────────────────────
export async function runDeviceBenchmark({ fingerprint, model, onProgress, force = false } = {}) {
  if (!hasWindow) return { status: 'unsupported', score: 0, subscores: {} }

  const progress = (pct, phase) => {
    if (typeof onProgress === 'function') onProgress(Math.round(pct), phase)
  }

  progress(2, 'alu')
  if (typeof performance === 'undefined' || typeof performance.now !== 'function') {
    return { status: 'unsupported', score: 0, subscores: {} }
  }

  // 1re passe ALU (mesure + référence pour le throttling)
  const alu1 = phaseAlu(150)
  progress(22, 'fp')
  const fp = Math.max(phaseFp(190), phaseFp(150))
  progress(38, 'mem')
  const mem = Math.max(phaseMem(170), phaseMem(140))
  progress(52, 'hash')
  const hash = Math.max(phaseHash(150), phaseHash(120))
  progress(64, 'gpu')
  const gpuRes = await phaseGpu(420)
  progress(80, 'fps')
  const fpsRes = await phaseFps(700)
  progress(92, 'alu')
  // 2e passe ALU : si elle chute de plus de 20 %, l'appareil throttle
  await sleep(30)
  const alu2 = phaseAlu(150)
  const alu = Math.max(alu1, alu2)
  const throttled = alu2 < alu1 * 0.8

  const measured = {
    alu, fp, mem, hash,
    gpu: gpuRes.gpuOps,
    fps: fpsRes.fps,
    throttled,
  }
  const { score, subscores } = computeScore(measured)
  progress(100, 'done')

  if (!score || !Number.isFinite(score) || score <= 0) {
    return { status: 'unsupported', score: 0, subscores }
  }

  const record = {
    version: BENCHMARK_VERSION,
    fingerprint: fingerprint || 'unknown',
    model: model || 'Android',
    score,
    subscores,
    measured: {
      alu: Math.round(alu), fp: Math.round(fp), mem: Math.round(mem),
      hash: Math.round(hash), gpu: Math.round(gpuRes.gpuOps),
      fps: Math.round(fpsRes.fps * 10) / 10,
      jank: Math.round(fpsRes.jank * 100), backend: gpuRes.backend,
    },
    throttled,
    date: Date.now(),
  }

  const previous = fingerprint ? getRecordedBenchmark(fingerprint) : null
  // Marge de 3 % : la variance normale d'une mesure ne doit pas
  // permettre de « gonfler » son score en relançant le test.
  const alreadyValid = previous && previous.version === BENCHMARK_VERSION && score <= previous.score * 1.03

  if (alreadyValid && !force) {
    return { status: 'already', score: previous.score, subscores: previous.subscores, record: previous }
  }

  saveBenchmark(fingerprint || 'unknown', record)
  return { status: 'ok', score, subscores, record, improved: !!previous && score > previous.score }
}
