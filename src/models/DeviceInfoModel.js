// ─────────────────────────────────────────────────────────────
//  DeviceInfoModel — traduction de device_info_model.dart
// ─────────────────────────────────────────────────────────────
//  device_info_model.dart (FlutterFlow) :
//      PageController? pageViewController;
//      bool? benchmarking;
//      int? benchmarkResult;
//      void dispose() { pageViewController = null; … }
//
//  → en React le PageController devient un index d'état, et les
//    deux autres champs restent identiques.
//
//  Champs ajoutés (ils n'existaient pas en Dart parce que le
//  téléphone fournissait device_* tout seul) :
//      device      → device_* détectés en local
//      detecting   → StreamBuilder « !snapshot.hasData »
//      phase / progress → avancement du benchmark (0-100)
//      score       → score record enregistré pour cet appareil
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { detectDevice, detectSlowFields, readDeviceCache, writeDeviceCache } from '../utils/deviceDetection.js'
import { BENCHMARK_VERSION, getRecordedBenchmark, runDeviceBenchmark } from '../utils/benchmark.js'
import { getMyBenchmarkScore, setMyBenchmarkScore } from '../data/globalRankData.js'

export function useDeviceInfoModel() {
  // ── champs du Dart ──
  const [pageViewController, setPageViewController] = useState(0) // page courante (0 | 1)
  const [benchmarking, setBenchmarking] = useState(false)          // bool? benchmarking
  const [benchmarkResult, setBenchmarkResult] = useState(0)        // int? benchmarkResult (-1 · 0 · score)

  // ── détection locale ──
  //  Le cache (20 min) permet un affichage INSTANTANÉ à la réouverture ;
  //  la détection réelle tourne ensuite en tâche de fond.
  const [device, setDevice] = useState(() => readDeviceCache())
  const [detecting, setDetecting] = useState(() => !readDeviceCache())
  const [score, setScore] = useState(() => getMyBenchmarkScore() || 0)
  const [phase, setPhase] = useState(null)      // phase en cours du benchmark
  const [progress, setProgress] = useState(0)   // 0 → 100
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }   // dispose()
  }, [])

  // onPageLoad : initState → détection en 2 temps
  //  1. rapide  → la page s'affiche (quelques ms, ou 0 ms si cache)
  //  2. lente   → taux de rafraîchissement, batterie, stockage
  const detect = useCallback(async () => {
    const cached = readDeviceCache()
    if (!cached) setDetecting(true)

    const fast = await detectDevice()
    if (!mounted.current || !fast) return
    setDevice(fast)
    setDetecting(false)
    writeDeviceCache(fast)

    if (fast.fingerprint) {
      const rec = getRecordedBenchmark(fast.fingerprint)
      if (rec && rec.version === BENCHMARK_VERSION) {
        setScore(rec.score)
        setMyBenchmarkScore(rec.score, fast.deviceModel)
      }
    }

    // 2e temps : les mesures lentes arrivent sans bloquer l'affichage
    const patch = await detectSlowFields(fast)
    if (!mounted.current || !patch) return
    setDevice((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...patch, meta: { ...prev.meta, ...(patch.meta || {}) } }
      writeDeviceCache(next)
      return next
    })
  }, [])

  useEffect(() => { detect() }, [detect])

  /** Bouton « Lancer le benchmark » → actions.runDeviceBenchmark() */
  const runBenchmark = useCallback(async () => {
    if (benchmarking) return 0
    setBenchmarking(true)
    setProgress(0)
    const res = await runDeviceBenchmark({
      fingerprint: device?.fingerprint,
      model: device?.deviceModel,
      onProgress: (pct, ph) => {
        if (!mounted.current) return
        setProgress(pct)
        setPhase(ph)
      },
    })
    if (!mounted.current) return res
    setBenchmarking(false)
    setPhase(null)
    setProgress(0)

    // Contrat Dart : -1 = déjà enregistré · 0 = indisponible · >0 = score
    const result = res.status === 'already' ? -1 : res.status === 'unsupported' ? 0 : res.score
    setBenchmarkResult(result)
    if (res.status === 'ok') {
      setScore(res.score)
      setMyBenchmarkScore(res.score, device?.deviceModel)
    } else if (res.status === 'already') {
      setScore(res.score)
    }
    return result
  }, [benchmarking, device])

  return useMemo(() => ({
    // Dart
    pageViewController, setPageViewController,
    benchmarking, setBenchmarking,
    benchmarkResult, setBenchmarkResult,
    // ajouts
    device, detecting, detect,
    score, phase, progress,
    runBenchmark,
  }), [pageViewController, benchmarking, benchmarkResult, device, detecting, detect,
       score, phase, progress, runBenchmark])
}
