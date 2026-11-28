# Publicités — Monetag (à activer plus tard)

> Décidé le 2026-11-28 : on termine d'abord **la logique, l'UI et le backend**,
> puis on revient sur **pubs + paiements**.

---

## 1. Réponse à la question « Monetag sur une app React ? »

**Oui.** Monetag est une régie **web** : elle fonctionne parfaitement sur cette
version React (contrairement à Unity Ads qui est natif mobile).
En revanche :

| Question | Réponse |
|---|---|
| Monetag donne-t-il un « lien » à enregistrer ? | **Non.** On enregistre un **domaine** que l'on possède, puis on crée des **zones** → chacune donne un **ZONE ID** + un script. |
| Peut-on réutiliser le code de mon site ? | **Oui, si le domaine est identique** (une zone est liée à son domaine). Pour `lvupstore.gamelvup.com` il faudra une **nouvelle zone**. |
| Les sous-domaines gratuits (`*.vercel.app`) ? | Souvent **refusés** — d'où le choix d'un sous-domaine de `gamelvup.com`. |
| Et si je publie sur Play Store ? | Monetag n'est **pas** fait pour une app native. Dans ce cas → AdMob / Unity Ads. Monetag reste pour la version web/PWA. |

## 2. Domaine retenu

```
lvupstore.gamelvup.com   →   CNAME vers Vercel
```
À faire au moment du déploiement :
1. Vercel → projet → **Domains** → ajouter `lvupstore.gamelvup.com`
2. Chez le registrar de `gamelvup.com` : `CNAME lvupstore → cname.vercel-dns.com`
3. Attendre la validation du certificat (quelques minutes)

## 3. Activation dans l'app (déjà codée, en veille)

Fichiers :
- `src/ads/monetag.js` — chargement du script de zone + `showInterstitial()`
- `src/ads/useAds.js` — équivalent de `initUnityAds()`, cooldown 60 s
- `.env.example` — variables à remplir

Étapes :
1. Monetag → **Add website** → `lvupstore.gamelvup.com`
2. Vérification : le `<meta name="monetag">` est déjà dans `index.html`
   (remplacer `REMPLACE_PAR_TON_CODE_DE_VERIFICATION`)
3. **Create zone** :
   - *Vignette Banner* / *In-Page Push* → pub discrète pendant la navigation
   - *Interstitial (OnClick SDK)* → plein écran, à déclencher sur une action
4. Copier le **ZONE ID** dans `.env` :
   ```
   VITE_MONETAG_ZONE=1234567
   VITE_MONETAG_SRC=            # laisser vide = CDN par défaut
   ```
5. Redéployer.

Tant que `VITE_MONETAG_ZONE` est vide, **aucune pub n'est chargée**
(`monetagStatus() === 'disabled'`).

## 4. Règles déjà respectées côté code

- `adsAllowedFor(user)` : si `subscriptionAds === true` ou `subcriptionLevel >= 3`
  → **aucune pub** (cohérent avec l'offre « Supprimer les pubs — 3.000 XOF »).
- Anti-spam : 1 interstitial max par minute.
- Déclencheurs prévus : ouverture d'une fiche jeu (`GamesDetail`),
  entrée dans un salon (`SalonGeneral`).
- PWA (`public/manifest.webmanifest`) → l'app s'installe sur l'écran d'accueil,
  ce qui améliore le remplissage publicitaire.
