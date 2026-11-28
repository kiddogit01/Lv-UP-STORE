# Device Info — détection matérielle + benchmark

Page `/device-info` (Profil → Paramètres → Gadget → **Mon smartphone**), reprise du
`DeviceInfoWidget` Flutter, avec deux parties retravaillées à ta demande :
la **détection des matériels** et le **benchmark**.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/components/DeviceInfoPage.jsx` | l'écran (AppBar 70, PageView 2 pages, indicateur 8 px) |
| `src/models/DeviceInfoModel.js` | `device_info_model.dart` (`pageViewController`, `benchmarking`, `benchmarkResult`) |
| `src/utils/deviceDetection.js` | détection réelle : Client Hints, WebGL, RAM, stockage, écran, batterie, réseau |
| `src/utils/deviceModelDb.js` | tables : GPU → SoC, code modèle → nom commercial |
| `src/utils/benchmark.js` | benchmark 6 phases + stockage local + anti-triche |
| `src/utils/deviceFunctions.js` | `deviceCpuGradientColor(cpu, isEnd)` et `formatRefreshRate(v)` du Dart |
| `src/data/globalRankData.js` | classement global / par niveau (mock Firestore) |

## 1. Détection — ce qui a changé

Le Dart lisait `device_model`, `device_cpu`, `device_ram_mb`… déjà remplis par le
téléphone. Dans le navigateur / la WebView ces champs n'existent pas : ils sont
maintenant reconstruits, par ordre de fiabilité :

1. **Pont natif** (si la page tourne dans l'APK) — voir plus bas
2. **User-Agent Client Hints** (`navigator.userAgentData.getHighEntropyValues`) :
   `model`, `architecture`, `bitness`, `platformVersion` → modèle exact, Android exact,
   ABI réelle (`arm64-v8a` / `armeabi-v7a`)
3. **Repli** : User-Agent + WebGL + API navigateur

Ce qui est déduit en plus :

- **Nom commercial** du téléphone : `SM-G991B` → « Galaxy S21 5G », `SM-S918B` →
  « Galaxy S23 Ultra », `CPH2585` → « OnePlus CPH2585 » (table `MODELS`, ~50 entrées :
  Samsung, Pixel, Infinix, TECNO, itel, Xiaomi, OPPO, realme, Honor…). Le code modèle
  reste affiché dessous.
- **GPU réel** : `WEBGL_debug_renderer_info` → `Adreno 730`, `Mali-G78 MP14`…
  (`ANGLE (Qualcomm, Adreno (TM) 730, OpenGL ES 3.2)` est nettoyé).
- **SoC** déduit du GPU : Adreno 730 → Snapdragon 8 Gen 1, Mali-G78 → Exynos 2100…
  + une gamme 1–5 qui pilote la couleur du dégradé de la carte CPU.
- **RAM** : `navigator.deviceMemory`, sinon estimation par gamme de SoC.
- **Stockage** : `navigator.storage.estimate()` (Chromium alloue ≈ 60 % du disque libre).
- **Écran** : résolution physique (`screen × devicePixelRatio`), densité (`× 160`),
  points tactiles, **taux de rafraîchissement mesuré** en `requestAnimationFrame`
  (recadré sur 60 / 90 / 120 / 144 Hz).
- **Batterie** (`getBattery`) et **réseau** (`navigator.connection`).

Tout ce qui est estimé reste affiché avec un **≈**. La carte détaillée « Détection »
a été retirée de l'interface pour correspondre à la capture Flutter de référence ; les
métadonnées restent utilisées en interne pour qualifier les estimations.

### Brancher l'APK (détection exacte)

Dans la WebView Flutter, expose un handler JS ; la page l'utilise automatiquement :

```dart
controller.addJavaScriptHandler(
  handlerName: 'LvupDeviceInfo',
  callback: (_) async => jsonEncode({
    'deviceModel': 'Galaxy S21 5G',
    'deviceModelCode': 'SM-G991B',
    'deviceCpu': 'Snapdragon 888',      // os.cpuInfo
    'deviceGpu': deviceInfo.gpu,        // GPU natif si dispo
    'deviceHardware': 'qcom,lahaina',
    'deviceAbi': 'arm64-v8a',
    'deviceRamMb': 7800,
    'deviceAvailableRamMb': 3100,
    'deviceStorageFreeGb': 42,
    'deviceStorageTotalGb': 128,
    'deviceAndroidVersion': '13',
    'deviceScreenResolution': '1080 x 2400',
    'deviceScreenDensityDpi': 420,
    'deviceScreenRefreshRate': 120.0,
  }),
);
```

Dès que `window.LvupDeviceInfo` existe, ses valeurs écrasent la détection web.

## 2. Benchmark — ce qui a changé

Ancien comportement Dart : une action custom renvoyait un score unique
(`-1` = déjà enregistré, `0` = non supporté). Nouveau :

| Phase | Mesure | Poids |
|---|---|---|
| ALU | entiers 32 bits (xorshift) | 22 % |
| FPU | sinus / cosinus / racines | 18 % |
| RAM | copie `Float32Array` 4 Mo | 16 % |
| HASH | FNV-1a sur 1 Mo | 9 % |
| GPU | shader WebGL (64 itérations/fragment) — repli Canvas 2D | 25 % |
| Fluidité | images/s réelles + jank sur 700 ms | 10 % |

- chaque phase est mesurée **2 fois**, on garde le meilleur → résultats stables ;
- budget de temps fixe → **≈ 2,4 s** au total ;
- **anti-throttling** : si la 2ᵉ passe ALU chute de plus de 20 %, pénalité de 3 % ;
- les phases indisponibles (pas de WebGL, `rAF` bloqué) sont **retirées et les poids
  renormalisés** — un GPU absent ne coule plus le score ;
- sous-scores normalisés sur une référence « milieu de gamme » puis ramenés sur une
  échelle type AnTuTu (≈ 150 000 → 900 000) ;
- **anti-triche** : empreinte appareil (`modèle + GPU + RAM + cœurs + écran`) +
  version de benchmark (`v3`) ; un même téléphone ne peut améliorer son score que de
  **plus de 3 %**, sinon le test répond « Benchmark déjà enregistré » (≠ -1 du Dart) ;
- historique local des 10 derniers tests (`lvup_benchmark_history`).

Pendant le test, le bouton affiche la progression (`Test en cours... 62 %`) et la phase
en cours ; les snackbars reprennent exactement le texte du Dart.

## 2 bis. Performances d'ouverture (optimisé)

Au départ la page attendait **toutes** les mesures avant de s'afficher, dont une mesure
du taux de rafraîchissement volontairement étalée sur 900 ms → ~3 s de spinner.

Trois changements :

1. **Détection en deux temps** (`detectDevice()` puis `detectSlowFields()`)
   - *rapide* : Client Hints, WebGL, écran, RAM, cœurs, Android → affichage immédiat
   - *lent, en tâche de fond* : taux de rafraîchissement, batterie, stockage →
     les valeurs arrivent après l'affichage (marquées `…` tant qu'elles manquent)
2. **Mesure du taux de rafraîchissement raccourcie** : 900 ms → ~250 ms, avec sortie
   anticipée dès 6 échantillons stables ; le résultat est mémorisé (il ne change pas).
3. **Pré-chauffage + cache 20 min** (`utils/devicePrewarm.js`) : la détection est lancée
   une fois pendant un temps mort au démarrage de l'app, puis stockée en
   `sessionStorage` → la page s'ouvre instantanément, même la première fois.

Mesures (environnement DOM simulé, plus lent qu'un vrai navigateur) :

| cas | avant | après |
|---|---|---|
| ouverture après pré-chauffage | ~1 050 ms (spinner) | **154 ms** (dont 0 ms d'attente réseau) |
| première ouverture sans cache | ~1 050 ms (spinner) | **135 ms** |
| réouverture | ~1 050 ms | **instantané** (cache) |

## 3. Classements

- **Classement global** : top 50, score décroissant puis date — avatar avec anneau
  or / argent / bronze, couronne FontAwesome sur les 3 premiers, bordure `primary`
  pour l'utilisateur courant, nom en `ShimmerEffect` coloré selon le rôle.
- **Classement de mon niveau** : même liste filtrée sur `subcriptionLevel`.
- Le score enregistré localement est injecté dans les deux listes : après un benchmark,
  le joueur apparaît immédiatement à sa place.

## 4. Vérifications faites

- `npm run build` : OK — 535 kB / **164 kB gzip** (1 seul chunk, pas de chargement différé).
- Test d'intégration en environnement DOM simulé (Android 14 / SM-S918B / Adreno) :
  - modèle résolu « Galaxy S23 Ultra », code `SM-S918B`, ABI `arm64-v8a`, Android 14 ;
  - benchmark exécuté → score enregistré, snackbar « Benchmark terminé » ;
  - 2ᵉ passage → snackbar « Benchmark déjà enregistré » ;
  - classements rendus (35 lignes), score du joueur présent ;
  - page entièrement traduite en EN et ES, textes d'origine en FR.
