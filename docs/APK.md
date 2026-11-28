# APK Android — build automatique (Capacitor + GitHub Actions)

L'app web est empaquetée dans une **WebView Android** via Capacitor. Un APK de test est
compilé automatiquement à chaque push : tu le téléphones depuis GitHub, sans installer
ni Android Studio ni le SDK.

```
src/ (React + Vite)
   └─ npm run build → dist/
        └─ npx cap sync android → android/app/src/main/assets/public/
             └─ gradlew assembleDebug → app-debug.apk
```

## 1. Mettre le projet sur GitHub (une seule fois)

```bash
cd game-lvup
git init
git add .
git commit -m "Lv-UP STORE — web app + enveloppe Android"
git branch -M main
git remote add origin https://github.com/<TON_COMPTE>/lv-up-store.git
git push -u origin main
```

> Le workflow `.github/workflows/android-apk.yml` se déclenche tout seul au push.

## 2. Récupérer l'APK — 3 façons

> Le build tourne **sur GitHub**, pas dans l'espace de travail Arena : aucun `.apk`
> n'existe avant le push. Délai : ≈ 5 min après chaque push.

### A. Depuis le téléphone — le plus simple (lien direct, pas de zip)

Dépôt → onglet **Releases** (à droite, sur la page d'accueil du dépôt)
→ dernière entrée **« APK de test N »** → télécharge `lv-up-store-debug-N.apk`
→ ouvrir le fichier → autoriser **« Installer des applications inconnues »** → Installer.

Lien direct : `https://github.com/<TON_COMPTE>/lv-up-store/releases/latest`

### B. Depuis un ordinateur (onglet Actions)

Onglet **Actions** → dernier run **« Android — APK de test + AAB Play Store »**
→ section **Artifacts** en bas → `lv-up-store-debug-<n>.zip` → décompresser → `.apk`.

### C. AAB pour le Play Store

Même onglet Actions → artefact `lv-up-store-aab-<n>` (contient `.aab` **et** `.apk` release).
Il n'apparaît que si les secrets de signature sont configurés (§ 5 bis).

Pour relancer un build sans changer le code : **Actions → Run workflow**.

## 3. Ce que contient l'enveloppe

| Réglage | Valeur |
|---|---|
| `appId` | `com.gamelvupstore.web` (modifiable dans `capacitor.config.json`) — **ne pas changer après publication** |
| Nom affiché | Lv-UP STORE |
| Orientation | **portrait** verrouillé |
| Icône / icône adaptative | logo Lv-UP STORE (toutes densités, fond `#021225`) |
| Splash screen | logo centré sur fond `#021225`, 600 ms |
| Barre de statut | `#0090FF`, icônes claires |
| Bouton retour Android | ferme le calque ouvert (Device Info, Paramètres, Notifications, jeu, collection, paywall…) puis revient à l'accueil ; quitte l'app si rien n'est ouvert |
| Permissions | `INTERNET` uniquement |

Le code correspondant au bouton retour est dans `src/App.jsx`
(`window.Capacitor.isNativePlatform()` → `import('@capacitor/app')`) : sur le web il ne
fait rien, le chunk n'est même pas chargé.

## 4. Construire en local (optionnel)

Prérequis : JDK 21 + Android SDK (Android Studio).

```bash
npm run apk:debug      # build web + cap sync + gradlew assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
npm run android:open   # ouvre le projet dans Android Studio
```

## 5. APK de production signé (plus tard, pour le Play Store)

Le job `release` est déjà écrit (commenté en bas du workflow). Il suffit de :

1. Générer un keystore :
   ```bash
   keytool -genkey -v -keystore lvup.keystore -alias lvup \
     -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Encoder en base64 : `base64 -w0 lvup.keystore`
3. Ajouter les secrets du dépôt : `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`,
   `KEY_ALIAS`, `KEY_PASSWORD`
4. Décommenter le job `release`.

## 5 bis. Google Play Store — fichier AAB (bundle)

Play Console n'accepte **que des `.aab`** pour les nouvelles applications. Le job
`aab` du workflow produit exactement ça : `./gradlew bundleRelease` → `app-release.aab`
signé, + un APK release pour tester sur ton téléphone.

### 5 bis.1 Créer la clé de signature (une seule fois, à garder précieusement)

```bash
keytool -genkey -v -keystore lvup-upload.keystore -alias lvup \
  -keyalg RSA -keysize 2048 -validity 10000
```

Puis, dans GitHub → **Settings → Secrets and variables → Actions** :

| Secret | Valeur |
|---|---|
| `KEYSTORE_BASE64` | `base64 -w0 lvup-upload.keystore` |
| `KEYSTORE_PASSWORD` | mot de passe du keystore |
| `KEY_ALIAS` | `lvup` |
| `KEY_PASSWORD` | mot de passe de la clé |

> ⚠️ **Ne m'envoie jamais le keystore ni les mots de passe dans le chat.** Ils n'ont
> besoin d'exister qu'en deux endroits : ton coffre (sauvegarde hors ligne) et les
> secrets GitHub. Une clé de signature perdue = impossibilité de publier des mises à
> jour (sauf réinitialisation de la *upload key* par Google, et seulement dans certains cas).

### 5 bis.2 La signature reste-t-elle la même ?

Oui, **tant que tu signes toujours avec le même keystore et le même alias**. Le
certificat (donc les empreintes SHA-1 / SHA-256) est contenu dans la clé, pas dans le
code : reconstruire l'AAB sur GitHub ne change rien à l'empreinte.

Trois règles pour que les mises à jour et Firebase continuent de fonctionner :

1. **Même keystore, même alias, à vie.** Le workflow affiche les empreintes à chaque
   build (« Empreinte de la clé ») : compare-les à celles de Play Console.
2. **Play App Signing** (activé par défaut sur les nouvelles apps) : Google re-signe
   l'app avec **sa** clé. Deux empreintes coexistent alors :
   - *upload key* (la tienne) → sert à authentifier tes uploads ;
   - *app signing key* (celle de Google) → c'est elle que voit le téléphone.
   → Les **deux** SHA-1/SHA-256 doivent être ajoutées dans Firebase
   (Project settings → Your apps → *Add fingerprint*), sinon Google Sign-In / phone auth
   casseront en production alors que ça marchait en debug.
   L'empreinte de Google se trouve dans Play Console → **Test et release → App signing**.
3. **Même `applicationId`** que l'app déjà publiée. Aujourd'hui le projet utilise
   `com.gamelvupstore.web` : **si ton app existe déjà sur le Play Store**, il faut passer
   à son identifiant exact (`com.gamelvupstore` d'après ton lien Play) **avant le premier
   upload**, sinon Play refuse l'AAB comme « nouvelle application ». Après publication,
   l'`applicationId` ne peut plus jamais changer.

### 5 bis.3 versionCode

`versionCode` = numéro du run GitHub, automatiquement croissant
(`-PversionCode=${{ github.run_number }}`), `versionName` = `1.0.<run>`.
Play exige un `versionCode` **strictement supérieur** au précédent : c'est garanti.

### 5 bis.4 Checklist Play Console (en plus de l'AAB)

- icône 512×512 PNG, **feature graphic** 1024×500, au moins 2 captures d'écran
- politique de confidentialité (URL) + formulaire **Data safety**
- classification du contenu, public cible
- `targetSdk` 35 (déjà le cas dans `variables.gradle`), 64 bits inclus par Capacitor
- compte de test interne recommandé avant la production (upload en *Internal testing*,
  l'AAB y est accepté exactement comme en production)

## 6. Limites connues d'une enveloppe WebView

- **Pas d'accès natif** au matériel : la page Device Info reste en détection web
  (marquée `≈`). Pour des valeurs exactes, brancher le handler JS `LvupDeviceInfo`
  (voir `docs/DEVICE_INFO.md` § « Brancher l'APK ») : la page le consomme déjà.
- **Téléchargements de jeux** : le WebView ne peut pas installer d'APK tout seul.
  Il faudra soit ouvrir le lien dans Chrome (`@capacitor/browser`), soit ajouter
  `REQUEST_INSTALL_PACKAGES` + FileProvider.
- **Mises à jour** : chaque nouveau build = réinstaller l'APK (le code web est
  embarqué). Pour tester sans réinstaller, garder la version déployée sur
  `lvupstore.gamelvup.com` et ouvrir le site dans Chrome.
- **Ads (Monetag)** : fonctionnent dans le WebView si le domaine/zones l'autorisent.
