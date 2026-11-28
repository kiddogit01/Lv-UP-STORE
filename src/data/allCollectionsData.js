// ─────────────────────────────────────────────────────────────
//  Cartes de AllCollectionsWidget (all_collections_widget.dart)
//  Les libellés entre guillemets sont ceux des FFLocalizations ;
//  FlutterFlow tronque les longues descriptions avec « ... » dans
//  le code généré → remplace-les par les textes complets.
//  ⚠️ Le Dart utilise Image.network (i.ibb.co) : les visuels ont
//  été téléchargés et stockés en local pour un rendu instantané.
// ─────────────────────────────────────────────────────────────
export const allCollectionsCards = [
  {
    key: 'gamesBrowser',
    route: 'GamesBrowerWidget',
    title: 'Jeux sur Navigateur',
    description: 'Découvrez des jeux captivants sur navigateur',
    countLabel: 'Liens: ',
    count: 24,
    image: '/assets/images/games_browser.jpg',
  },
  {
    key: 'emulator',
    route: 'EmulatorListeWidget',
    title: 'Émulateurs',
    description: 'retrouvez tous les emulateurs ici',
    countLabel: 'Emu: ',
    count: 9,
    // Le Dart : Image.asset('assets/images/image.jpg') — asset générique
    image: '/assets/images/PC.png',
  },
  {
    key: 'apkMode',
    route: 'ApplicationsModeListeWidget',
    title: 'Applications Mode',
    description: 'Découvrez des applications modifiées',
    countLabel: 'Apk: ',
    count: 18,
    image: '/assets/images/apk_mode.jpg',
  },
  {
    key: 'cloudGaming',
    route: 'CloudGamingListeWidget',
    title: 'Cloud Gaming',
    description: 'Découvrez une sélection d\u2019applications cloud',
    countLabel: 'Cloud: ',
    count: 6,
    image: '/assets/images/cloud_gaming_cover.jpg',
  },
  {
    key: 'applicationsPremium',
    route: 'ApplicationsPremiumListeWidget',
    // Typo d'origine conservée : « Aplications Premium »
    title: 'Aplications Premium',
    description: 'Découvrez une sélection d\u2019applications premium',
    countLabel: 'Appli: ',
    count: 11,
    image: '/assets/images/cloud_gaming_cover.jpg', // même visuel dans le Dart
  },
]
