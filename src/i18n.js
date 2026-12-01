// ─────────────────────────────────────────────────────────────
//  i18n — équivalent de FFLocalizations / setAppLanguage(context, code)
//
//  • fr / en / es, comme dans l'app Flutter
//  • la clé est la chaîne française affichée à l'écran
//  • t('…') renvoie la traduction de la langue courante
//  • useLanguage() re-rend le composant quand la langue change ;
//    App.jsx l'utilise aussi → toute l'app se re-rend.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react'

export const LANGUAGES = [
  { code: 'fr', flag: '🇫🇷', label: 'Français' },
  { code: 'en', flag: '  🇬🇧', label: 'English' }, // espace d'origine conservé (Dart)
  { code: 'es', flag: '🇪🇸', label: 'España' },
]

// ── Dictionnaire : { 'texte français': { en: '…', es: '…' } } ──
export const DICT = {
  // ── Navigation ──
  Accueil: { en: 'Home', es: 'Inicio' },
  Games: { en: 'Games', es: 'Juegos' },
  Jeux: { en: 'Games', es: 'Juegos' },
  Salon: { en: 'Lounge', es: 'Sala' },
  Profile: { en: 'Profile', es: 'Perfil' },
  Profil: { en: 'Profile', es: 'Perfil' },
  Notifications: { en: 'Notifications', es: 'Notificaciones' },

  // ── Home ──
  Collections: { en: 'Collections', es: 'Colecciones' },
  Autres: { en: 'Others', es: 'Otros' },
  'NOUS SUIVRE': { en: 'FOLLOW US', es: 'SÍGUENOS' },
  Securite: { en: 'Security', es: 'Seguridad' },
  Condition: { en: 'Terms', es: 'Condiciones' },
  'Supprimer les pubs': { en: 'Remove ads', es: 'Eliminar anuncios' },
  'Paiement mensuel - 3.000 XOF': { en: 'Monthly payment - 3,000 XOF', es: 'Pago mensual - 3.000 XOF' },
  Activer: { en: 'Activate', es: 'Activar' },

  // ── Game ──
  'Rechercher...': { en: 'Search...', es: 'Buscar...' },
  'Aucun jeu trouvé': { en: 'No games found', es: 'No se encontraron juegos' },
  Tous: { en: 'All', es: 'Todos' },

  // ── Salon ──
  'Salon verrouillé': { en: 'Lounge locked', es: 'Sala bloqueada' },
  'Ton niveau actuel :': { en: 'Your current level: ', es: 'Tu nivel actual: ' },
  Compris: { en: 'Got it', es: 'Entendido' },

  // ── Profile ──
  Paramètres: { en: 'Settings', es: 'Ajustes' },
  Abonements: { en: 'Subscriptions', es: 'Suscripciones' },
  Assistance: { en: 'Support', es: 'Asistencia' },
  Deconnexion: { en: 'Log out', es: 'Cerrar sesión' },
  pubs: { en: 'ads', es: 'anuncios' },
  'ID copié': { en: 'ID copied', es: 'ID copiado' },
  'Accès refusé, Niveau 2 requis !': { en: 'Access denied, Level 2 required!', es: '¡Acceso denegado, se requiere nivel 2!' },

  // ── Messages système (niveaux / paywall) ──
  'Tu es déjà au niveau 1': { en: 'You are already at level 1', es: 'Ya estás en el nivel 1' },
  'Tu es déjà au niveau 2': { en: 'You are already at level 2', es: 'Ya estás en el nivel 2' },
  'Tu es déjà au niveau 3': { en: 'You are already at level 3', es: 'Ya estás en el nivel 3' },
  'Tu es déjà au niveau 4': { en: 'You are already at level 4', es: 'Ya estás en el nivel 4' },
  'tu es un admis !': { en: 'you are an admit!', es: '¡eres un admitido!' },
  'Réduction -30%': { en: '-30% off', es: '-30% de descuento' },
  'Niveau 3 (Maître)': { en: 'Level 3 (Master)', es: 'Nivel 3 (Maestro)' },

  // ── Device Info (/device-info) ──
  Retour: { en: 'Back', es: 'Volver' },
  'Fais glisser pour voir le classement': { en: 'Swipe to see the ranking', es: 'Desliza para ver la clasificación' },
  PROCESSEUR: { en: 'PROCESSOR', es: 'PROCESADOR' },
  'Non identifié': { en: 'Unidentified', es: 'No identificado' },
  'Version Android': { en: 'Android version', es: 'Versión de Android' },
  inconnu: { en: 'unknown', es: 'desconocida' },
  ' (déduit du GPU)': { en: ' (inferred from GPU)', es: ' (deducido del GPU)' },
  'Matériel :': { en: 'Hardware:', es: 'Hardware:' },
  'Non disponible': { en: 'Not available', es: 'No disponible' },
  'Appareil Android': { en: 'Android device', es: 'Dispositivo Android' },
  'Modèle non disponible': { en: 'Model not available', es: 'Modelo no disponible' },
  'Code modèle :': { en: 'Model code:', es: 'Código de modelo:' },
  'Mémoire et stockage': { en: 'Memory & storage', es: 'Memoria y almacenamiento' },
  'RAM Total :': { en: 'Total RAM:', es: 'RAM total:' },
  'RAM disponible :': { en: 'Available RAM:', es: 'RAM disponible:' },
  'Stockage libre :': { en: 'Free storage:', es: 'Almacenamiento libre:' },
  Écran: { en: 'Screen', es: 'Pantalla' },
  'Résolution d’écran :': { en: 'Screen resolution:', es: 'Resolución de pantalla:' },
  Pixels: { en: 'Pixels', es: 'Píxeles' },
  'Densité de pixels :': { en: 'Pixel density:', es: 'Densidad de píxeles:' },
  PPP: { en: 'DPI', es: 'PPP' },
  'Taux de rafraîchissement :': { en: 'Refresh rate:', es: 'Frecuencia de actualización:' },
  'Benchmark CPU + GPU': { en: 'CPU + GPU benchmark', es: 'Benchmark CPU + GPU' },
  'Score record :': { en: 'Best score:', es: 'Mejor puntuación:' },
  'Test CPU et rendu graphique de l’appareil': {
    en: 'CPU test and graphics rendering of the device',
    es: 'Prueba de CPU y renderizado gráfico del dispositivo',
  },
  'Test en cours...': { en: 'Testing in progress...', es: 'Pruebas en curso...' },
  'Lancer le benchmark': { en: 'Launch the benchmark', es: 'Lanzar el benchmark' },
  'Phase :': { en: 'Phase:', es: 'Fase:' },
  'calcul entier': { en: 'integer math', es: 'cálculo entero' },
  'calcul flottant': { en: 'floating point', es: 'cálculo flotante' },
  'mémoire vive': { en: 'memory', es: 'memoria' },
  hachage: { en: 'hashing', es: 'hashing' },
  'GPU (WebGL)': { en: 'GPU (WebGL)', es: 'GPU (WebGL)' },
  fluidité: { en: 'smoothness', es: 'fluidez' },
  terminé: { en: 'done', es: 'terminado' },
  Détection: { en: 'Detection', es: 'Detección' },
  'Source :': { en: 'Source:', es: 'Fuente:' },
  'pont natif Android (exact)': { en: 'native Android bridge (exact)', es: 'puente nativo Android (exacto)' },
  'User-Agent Client Hints (exact)': { en: 'User-Agent Client Hints (exact)', es: 'User-Agent Client Hints (exacto)' },
  'User-Agent (approximatif)': { en: 'User-Agent (approximate)', es: 'User-Agent (aproximado)' },
  'Architecture :': { en: 'Architecture:', es: 'Arquitectura:' },
  'Cœurs :': { en: 'Cores:', es: 'Núcleos:' },
  'Batterie :': { en: 'Battery:', es: 'Batería:' },
  'en charge': { en: 'charging', es: 'cargando' },
  'Non exposée par le navigateur': { en: 'Not exposed by the browser', es: 'No expuesta por el navegador' },
  'Réseau :': { en: 'Network:', es: 'Red:' },
  'Écran tactile :': { en: 'Touch screen:', es: 'Pantalla táctil:' },
  points: { en: 'points', es: 'puntos' },
  'Benchmark déjà enregistré': { en: 'Benchmark already recorded', es: 'Benchmark ya registrado' },
  'Benchmark terminé': { en: 'Benchmark complete', es: 'Benchmark completado' },
  'Benchmark indisponible sur cet appareil': { en: 'Benchmark unavailable on this device', es: 'Benchmark no disponible en este dispositivo' },
  'Classement global': { en: 'Global ranking', es: 'Clasificación global' },
  'Top 50: joueurs classés': { en: 'Top 50: ranked players', es: 'Los 50 mejores: jugadores clasificados' },
  'Classement de mon niveau': { en: 'My level ranking', es: 'Clasificación de mi nivel' },
  'Top 50: Niveau': { en: 'Top 50: Level', es: 'Los 50 mejores: Nivel' },
  'Glisse vers la droite pour revoir tes infos': {
    en: 'Swipe right to see your info again',
    es: 'Desliza a la derecha para ver tus datos',
  },
  'Aucun joueur classé pour le moment': { en: 'No ranked players yet', es: 'Todavía no hay jugadores clasificados' },

  // ── Commentaires ──
  "à l'instant": { en: 'just now', es: 'hace un instante' },
  'il y a {n} min': { en: '{n} min ago', es: 'hace {n} min' },
  'il y a {n} h': { en: '{n} h ago', es: 'hace {n} h' },
  'il y a {n} j': { en: '{n} d ago', es: 'hace {n} d' },
  'il y a {n} sem': { en: '{n} wk ago', es: 'hace {n} sem' },
  'il y a {n} mois': { en: '{n} mo ago', es: 'hace {n} meses' },
  'il y a {n} an(s)': { en: '{n} yr(s) ago', es: 'hace {n} año(s)' },
  'Le meilleur GTA de tous les temps, les graphismes sont fous sur PC !':
    { en: 'The best GTA of all time, the graphics are insane on PC!', es: '¡El mejor GTA de todos los tiempos, los gráficos son una locura en PC!' },
  'Ça tourne bien même sur une config moyenne, je recommande.':
    { en: 'Runs well even on a mid-range setup, I recommend it.', es: 'Funciona bien incluso en un equipo medio, lo recomiendo.' },
  'Installation simple, merci Lv-UP STORE 🔥': { en: 'Simple install, thanks Lv-UP STORE 🔥', es: 'Instalación sencilla, gracias Lv-UP STORE 🔥' },
  'Le gameplay Switch est correct, le mode carrière est top.':
    { en: 'Switch gameplay is fine, career mode is great.', es: 'El gameplay de Switch está bien, el modo carrera es genial.' },
  'Bon jeu mais les menus sont lents.': { en: 'Good game but the menus are slow.', es: 'Buen juego pero los menús son lentos.' },
  'Plus de 130 personnages, un régal pour les fans de Naruto.':
    { en: 'Over 130 characters, a treat for Naruto fans.', es: 'Más de 130 personajes, un placer para los fans de Naruto.' },

  // ── Genres de jeux ──
  'Action, Monde Ouvert': { en: 'Action, Open World', es: 'Acción, Mundo Abierto' },
  'Sport, Football': { en: 'Sports, Football', es: 'Deportes, Fútbol' },
  'Combat, Anime': { en: 'Fighting, Anime', es: 'Combate, Anime' },
  'Action, Aventure': { en: 'Action, Adventure', es: 'Acción, Aventura' },
  'RPG, Anime': { en: 'RPG, Anime', es: 'RPG, Anime' },
  'Course, Fun': { en: 'Racing, Fun', es: 'Carreras, Diversión' },
  'RPG, Action': { en: 'RPG, Action', es: 'RPG, Acción' },
  'RPG, Monde Ouvert': { en: 'RPG, Open World', es: 'RPG, Mundo Abierto' },
  Aventure: { en: 'Adventure', es: 'Aventura' },
  RPG: { en: 'RPG', es: 'RPG' },
  FPS: { en: 'FPS', es: 'FPS' },

  // ── Descriptions des jeux ──
  'Explore Los Santos dans un monde ouvert immense. Missions, braquages et liberté totale dans l’univers GTA.':
    { en: 'Explore Los Santos in a huge open world. Missions, heists and total freedom in the GTA universe.', es: 'Explora Los Santos en un enorme mundo abierto. Misiones, atracos y libertad total en el universo GTA.' },
  'Le football nouvelle génération sur Nintendo Switch. HyperMotion, clubs, modes de jeu et matchs réalistes.':
    { en: 'Next-gen football on Nintendo Switch. HyperMotion, clubs, game modes and realistic matches.', es: 'El fútbol de nueva generación en Nintendo Switch. HyperMotion, clubes, modos de juego y partidos realistas.' },
  'Combats ninja spectaculaires avec Naruto, Boruto et plus de 130 personnages. Le jeu de combat anime ultime.':
    { en: 'Spectacular ninja battles with Naruto, Boruto and over 130 characters. The ultimate anime fighting game.', es: 'Espectaculares combates ninja con Naruto, Boruto y más de 130 personajes. El juego de lucha anime definitivo.' },
  'Kratos part en mission sur PSP. Un classique portable de la saga God of War.':
    { en: 'Kratos heads out on a mission on PSP. A portable classic from the God of War saga.', es: 'Kratos parte de misión en PSP. Un clásico portátil de la saga God of War.' },
  'L’histoire de Zack Fair avant Final Fantasy VII, sur PSP.':
    { en: 'The story of Zack Fair before Final Fantasy VII, on PSP.', es: 'La historia de Zack Fair antes de Final Fantasy VII, en PSP.' },
  'Retour à San Andreas sur PS2. Le GTA légendaire en monde ouvert.':
    { en: 'Back to San Andreas on PS2. The legendary open-world GTA.', es: 'Vuelve a San Andreas en PS2. El legendario GTA en mundo abierto.' },
  'PES 2014 sur PlayStation 2, le football à l’ancienne.':
    { en: 'PES 2014 on PlayStation 2, old-school football.', es: 'PES 2014 en PlayStation 2, el fútbol de antes.' },
  'Persona 4 Golden sur PS Vita, le RPG culte porté en portable.':
    { en: 'Persona 4 Golden on PS Vita, the cult RPG brought to portable.', es: 'Persona 4 Golden en PS Vita, el RPG de culto llevado a portátil.' },
  'Joel et Ellie dans un monde post-apocalyptique. Un chef-d’œuvre PS3.':
    { en: 'Joel and Ellie in a post-apocalyptic world. A PS3 masterpiece.', es: 'Joel y Ellie en un mundo post-apocalíptico. Una obra maestra de PS3.' },
  'FPS rapide et nerveux sur PS3.': { en: 'Fast and frantic FPS on PS3.', es: 'FPS rápido y frenético en PS3.' },
  'Courses délirantes sur Wii avec Mario et ses amis.':
    { en: 'Crazy racing on Wii with Mario and his friends.', es: 'Carreras disparatadas en Wii con Mario y sus amigos.' },
  'Zelda Wind Waker HD sur Wii U, remake du classique GameCube.':
    { en: 'Zelda Wind Waker HD on Wii U, a remake of the GameCube classic.', es: 'Zelda Wind Waker HD en Wii U, remake del clásico de GameCube.' },
  'Un RPG d’action exigeant dans l’Entre-deux Terres. Sur PC.':
    { en: 'A demanding action RPG in the Lands Between. On PC.', es: 'Un RPG de acción exigente en las Tierras Intermedias. En PC.' },
  'Night City vous attend sur PC. RPG futuriste en monde ouvert.':
    { en: 'Night City awaits you on PC. A futuristic open-world RPG.', es: 'Night City te espera en PC. RPG futurista en mundo abierto.' },

  // ── Abonnements ──
  Abonnements: { en: 'Subscriptions', es: 'Suscripciones' },
  'Choisir le niveau que tu veux atteindre': { en: 'Choose the level you want to reach', es: 'Elige el nivel que quieres alcanzar' },
  NOOB: { en: 'NOOB', es: 'NOVATO' }, PRO: { en: 'PRO', es: 'PRO' }, ELITE: { en: 'ELITE', es: 'ÉLITE' }, MAITRE: { en: 'MASTER', es: 'MAESTRO' },
  'Niveau 0': { en: 'Level 0', es: 'Nivel 0' }, 'Niveau 1': { en: 'Level 1', es: 'Nivel 1' }, 'Niveau 2': { en: 'Level 2', es: 'Nivel 2' },
  Gratuit: { en: 'Free', es: 'Gratis' }, '/mois': { en: '/month', es: '/mes' },
  Meilleur: { en: 'Best', es: 'Mejor' },
  'Masquer les accès': { en: 'Hide benefits', es: 'Ocultar ventajas' },
  'Voir les accès et avantages': { en: 'View access and benefits', es: 'Ver accesos y ventajas' },
  'Acces à tous les jeux': { en: 'Access to all games', es: 'Acceso a todos los juegos' },
  Telechargements: { en: 'Downloads', es: 'Descargas' },
  'Accès aux cloud gaming': { en: 'Access to cloud gaming', es: 'Acceso a juegos en la nube' },
  'Liste des smartphone compatible': { en: 'Compatible smartphone list', es: 'Lista de smartphones compatibles' },
  'Applications mobile premium': { en: 'Premium mobile apps', es: 'Aplicaciones móviles premium' },
  Publicites: { en: 'Ads', es: 'Anuncios' },
  'Accès au salon de disccusion': { en: 'Access to the chat lounge', es: 'Acceso a la sala de chat' },
  'Laisser des commentaire': { en: 'Post comments', es: 'Publicar comentarios' },
  'Notifications sondage': { en: 'Poll notifications', es: 'Notificaciones de encuestas' },
  'Notifications événement': { en: 'Event notifications', es: 'Notificaciones de eventos' },
  'Modification du profile (nom, photo)': { en: 'Edit profile (name, photo)', es: 'Editar perfil (nombre, foto)' },
  'Echanger avec キKiddoシ': { en: 'Chat with キKiddoシ', es: 'Chatear con キKiddoシ' },
  'Bonus cadeaux Exclusifs !': { en: 'Exclusive gift bonuses!', es: '¡Bonos de regalo exclusivos!' },
  'Telechargements 3/Jours': { en: '3 downloads/day', es: '3 descargas/día' },
  'Telechargements 6/Jours': { en: '6 downloads/day', es: '6 descargas/día' },
  'Telechargements 12/Jours': { en: '12 downloads/day', es: '12 descargas/día' },
  'Telechargements illimité/Jours': { en: 'Unlimited downloads/day', es: 'Descargas ilimitadas/día' },
  'Publicites massive': { en: 'Heavy advertising', es: 'Publicidad intensa' },
  'Publicites moderée': { en: 'Moderate advertising', es: 'Publicidad moderada' },
  'Publicites supprimer': { en: 'Ads removed', es: 'Sin anuncios' },
  'Gratuit (niveau de base)': { en: 'Free (basic level)', es: 'Gratis (nivel básico)' },
  'Level-UP': { en: 'Level up', es: 'Subir de nivel' },
  'PROGRAMMES CRÉATEUR': { en: 'CREATOR PROGRAM', es: 'PROGRAMA DE CREADORES' },
  "S'incrire": { en: 'Sign up', es: 'Inscribirse' },
  'vous aller recevoire une notification des que cette fonctionnalité sera disponible !': { en: 'You will receive a notification as soon as this feature is available!', es: '¡Recibirás una notificación cuando esta función esté disponible!' },
  'Bientot disponible': { en: 'Coming soon', es: 'Próximamente' },
  'Le programme Créateur (Idole) est en cours de développement. Vous recevrez une notification dès son lancement officiel.': { en: 'The Creator Program (Idole) is in development. You will be notified when it officially launches.', es: 'El Programa de Creadores (Idole) está en desarrollo. Te avisaremos cuando se lance oficialmente.' },
  'Tu es déjà noob': { en: 'You are already a noob', es: 'Ya eres novato' },
  'Échec de montée en niveau {n}': { en: 'Level {n} upgrade failed', es: 'Error al subir al nivel {n}' },
  'Montée en niveau {n} réussie !': { en: 'Successfully upgraded to level {n}!', es: '¡Subida al nivel {n} completada!' },

  // ── Notifications / sondage ──
  'Ton fil de notifications': { en: 'Your notification feed', es: 'Tu centro de notificaciones' },
  'Actualités, événements et votes de la communauté': { en: 'News, events and community polls', es: 'Noticias, eventos y votaciones de la comunidad' },
  'Retirer le check-in': { en: 'Remove check-in', es: 'Quitar asistencia' },
  'Faire un check-in': { en: 'Check in', es: 'Marcar asistencia' },
  'Competition/Evenement': { en: 'Competition/Event', es: 'Competición/Evento' },
  'Vote enregistré 🗳✅️ — Merci pour ta participation.': { en: 'Vote recorded 🗳✅️ — Thanks for taking part.', es: 'Voto registrado 🗳✅️ — Gracias por participar.' },
  'Yo, Bienvenu': { en: 'Yo, welcome', es: 'Yo, bienvenido' },

  // ── Salon : accès refusé ──
  'nécessite le': { en: 'requires', es: 'requiere el' },
  'Accès refusé, niveau {n} requis': { en: 'Access denied, level {n} required', es: 'Acceso denegado, nivel {n} requerido' },

  // ── GamesDownload : firmware ──
  Général: { en: 'General', es: 'General' },
  'Rétro Gaming': { en: 'Retro Gaming', es: 'Retro Gaming' },
  'Astuces & Tips': { en: 'Tips & Tricks', es: 'Trucos y consejos' },
  Élite: { en: 'Elite', es: 'Élite' },
  'Le salon principal de Lv-UP. Discute de tout et de rien, présente-toi et rencontre la communauté des gamers.':
    { en: 'The main Lv-UP lounge. Chat about anything, introduce yourself and meet the gamer community.', es: 'La sala principal de Lv-UP. Habla de todo, preséntate y conoce a la comunidad gamer.' },
  'PSP, PS2, PS3, Wii… Les classiques ont leur salon dédié. Partage tes souvenirs et tes meilleures trouvailles.':
    { en: 'PSP, PS2, PS3, Wii… The classics have their own lounge. Share your memories and best finds.', es: 'PSP, PS2, PS3, Wii… Los clásicos tienen su sala. Comparte tus recuerdos y tus mejores hallazgos.' },
  'Tutos, codes, réglages et astuces pour tirer le meilleur de tes consoles. Réservé aux membres montés en niveau.':
    { en: 'Tutorials, codes, settings and tips to get the most out of your consoles. For members who levelled up.', es: 'Tutoriales, códigos, ajustes y trucos para sacar lo mejor de tus consolas. Reservado a miembros con nivel.' },
  'Salon privé des Maîtres et Admis. Événements, avant-premières et discussions exclusives de la team Lv-UP.':
    { en: 'Private lounge for Masters and Admits. Events, previews and exclusive Lv-UP team talks.', es: 'Sala privada de Maestros y Admitidos. Eventos, avances y charlas exclusivas del equipo Lv-UP.' },

  // ── Notifications (contenus) ──
  'Yo, Bienvenu sur Lv-UP STORE 🎮 Abonne-toi pour ne rien rater !':
    { en: 'Yo, welcome to Lv-UP STORE 🎮 Subscribe so you miss nothing!', es: '¡Yo, bienvenido a Lv-UP STORE 🎮 Suscríbete para no perderte nada!' },
  'La nouvelle vidéo est en ligne : les 5 meilleurs jeux PSP sur Android !':
    { en: 'The new video is live: the 5 best PSP games on Android!', es: '¡El nuevo vídeo ya está online: los 5 mejores juegos de PSP para Android!' },
  '🔴 Je suis en LIVE maintenant, on teste les jeux PS2 !':
    { en: '🔴 I am LIVE now, testing PS2 games!', es: '🔴 ¡Estoy en DIRECTO ahora, probando juegos de PS2!' },
  'Bonsoir chers utilisateurs': { en: 'Good evening dear users', es: 'Buenas noches queridos usuarios' },
  'Nouvelle collection PSP ajoutée : 12 jeux disponibles dès maintenant.':
    { en: 'New PSP collection added: 12 games available right now.', es: 'Nueva colección PSP añadida: 12 juegos disponibles ahora mismo.' },
  'Mise à jour de l’application : téléchargements plus rapides ⚡':
    { en: 'App update: faster downloads ⚡', es: 'Actualización de la app: descargas más rápidas ⚡' },
  'Tournoi FIFA 23': { en: 'FIFA 23 Tournament', es: 'Torneo FIFA 23' },
  'Ligue en ligne — inscriptions ouvertes jusqu’à dimanche.':
    { en: 'Online league — sign-ups open until Sunday.', es: 'Liga online — inscripciones abiertas hasta el domingo.' },
  'Naruto Storm : Coupe des Ninjas': { en: 'Naruto Storm: Ninja Cup', es: 'Naruto Storm: Copa de los Ninjas' },
  'Affrontements 1v1, le vainqueur gagne 1 mois Premium.':
    { en: '1v1 battles, the winner gets 1 month of Premium.', es: 'Combates 1v1, el ganador gana 1 mes Premium.' },
  'Quel jeu pour le prochain live ?': { en: 'Which game for the next live?', es: '¿Qué juego para el próximo directo?' },
  'ligue en ligne': { en: 'online league', es: 'liga online' },
  // ── GamesDetail ──
  'Limite quotidienne atteinte pour votre niveau': { en: 'Daily limit reached for your level', es: 'Límite diario alcanzado para tu nivel' },
  'téléchargements aujourd’hui': { en: 'downloads today', es: 'descargas hoy' },
  niveau: { en: 'level', es: 'nivel' },
  Télécharger: { en: 'Download', es: 'Descargar' },
  'Notes et avis': { en: 'Ratings & reviews', es: 'Notas y reseñas' },
  'Smartphone Compatible': { en: 'Smartphone Compatible', es: 'Compatible con smartphone' },
  'Vérifier si ton appareil est dans la liste': { en: 'Check if your device is on the list', es: 'Comprueba si tu dispositivo está en la lista' },
  'Niveau 1 requis': { en: 'Level 1 required', es: 'Nivel 1 requerido' },
  'Niveau 1 (Pro)': { en: 'Level 1 (Pro)', es: 'Nivel 1 (Pro)' },
  Fermer: { en: 'Close', es: 'Cerrar' },
  'Accès refusé, Niveau 1 requis !': { en: 'Access denied, Level 1 required!', es: '¡Acceso denegado, se requiere nivel 1!' },

  // ── GamesDownload ──
  'Tutoriel de Téléchargement': { en: 'Download Tutorial', es: 'Tutorial de descarga' },
  "Télécharger l'emulateur": { en: 'Download the emulator', es: 'Descargar el emulador' },
  'Emulateur - Android': { en: 'Emulator - Android', es: 'Emulador - Android' },
  'Firmawer 1': { en: 'Firmware 1', es: 'Firmware 1' },
  'Firmawer 2': { en: 'Firmware 2', es: 'Firmware 2' },
  Firmawer: { en: 'Firmware', es: 'Firmware' },
  'Télécharger le fichier du Jeu': { en: 'Download the game file', es: 'Descargar el archivo del juego' },
  'Telecharger le jeu': { en: 'Download the game', es: 'Descargar el juego' },
  'Suivrez le tutoriel si-dessous': { en: 'Follow the tutorial below', es: 'Sigue el tutorial de abajo' },
  'Tutoriel Android': { en: 'Android Tutorial', es: 'Tutorial de Android' },
  'Tutoriel en cours de creation....': { en: 'Tutorial being created....', es: 'Tutorial en creación....' },
  "S'abonner pour être notifié": { en: 'Subscribe to get notified', es: 'Suscríbete para recibir avisos' },
  'Suivez attentivement toutes les étapes': { en: 'Follow all the steps carefully', es: 'Sigue atentamente todos los pasos' },
  'Aucun émulateur Android disponible.': { en: 'No Android emulator available.', es: 'No hay emulador de Android disponible.' },
  'Limite atteinte': { en: 'Limit reached', es: 'Límite alcanzada' },
  'Tu as atteint': { en: 'You have reached', es: 'Has alcanzado' },
  'Monte de niveau pour en débloquer plus.': { en: 'Level up to unlock more.', es: 'Sube de nivel para desbloquear más.' },
  'Télécharger les deux Firmawer': { en: 'Download both firmwares', es: 'Descargar los dos firmwares' },
  'Télécharger le Firmawer et le ProdKey': { en: 'Download the firmware and the ProdKey', es: 'Descargar el firmware y el ProdKey' },

  // ── AllCollections ──
  'Jeux sur Navigateur': { en: 'Games in Browser', es: 'Juegos en el navegador' },
  'Découvrez des jeux captivants sur navigateur': { en: 'Discover captivating browser games', es: 'Descubre juegos apasionantes en el navegador' },
  'Liens: ': { en: 'Links: ', es: 'Enlaces: ' },
  Émulateurs: { en: 'Emulators', es: 'Emuladores' },
  'retrouvez tous les emulateurs ici': { en: 'find all the emulators here', es: 'encuentra todos los emuladores aquí' },
  'Emu: ': { en: 'Emu: ', es: 'Emu: ' },
  'Applications Mode': { en: 'Modded Apps', es: 'Aplicaciones mod' },
  'Découvrez des applications modifiées': { en: 'Discover modded applications', es: 'Descubre aplicaciones modificadas' },
  'Apk: ': { en: 'Apk: ', es: 'Apk: ' },
  'Cloud Gaming': { en: 'Cloud Gaming', es: 'Cloud Gaming' },
  'Découvrez une sélection d’applications cloud': { en: 'Discover a selection of cloud apps', es: 'Descubre una selección de aplicaciones cloud' },
  'Cloud: ': { en: 'Cloud: ', es: 'Cloud: ' },
  'Aplications Premium': { en: 'Premium Apps', es: 'Aplicaciones Premium' },
  'Découvrez une sélection d’applications premium': { en: 'Discover a selection of premium apps', es: 'Descubre una selección de aplicaciones premium' },
  'Appli: ': { en: 'App: ', es: 'App: ' },

  // ── GameCollection ──
  'PSP Collection': { en: 'PSP Collection', es: 'Colección PSP' },
  'PS2 Collection': { en: 'PS2 Collection', es: 'Colección PS2' },
  'PSVita Collection': { en: 'PSVita Collection', es: 'Colección PSVita' },
  'PS3 Collection': { en: 'PS3 Collection', es: 'Colección PS3' },
  'Nitendo Wii Collection': { en: 'Nintendo Wii Collection', es: 'Colección Nintendo Wii' },
  'Nitendo Wii U Collection': { en: 'Nintendo Wii U Collection', es: 'Colección Nintendo Wii U' },
  'Nitendo Switch Collection': { en: 'Nintendo Switch Collection', es: 'Colección Nintendo Switch' },
  'PC Collection': { en: 'PC Collection', es: 'Colección PC' },
  'Cloud Gaming Collection': { en: 'Cloud Gaming Collection', es: 'Colección Cloud Gaming' },

  // ── Notifications ──
  'Message de Kiddo': { en: 'Message from Kiddo', es: 'Mensaje de Kiddo' },
  'Message de GAME Lv-UP': { en: 'Message from GAME Lv-UP', es: 'Mensaje de GAME Lv-UP' },
  'Événements et Compétitions': { en: 'Events & Competitions', es: 'Eventos y Competiciones' },
  'Sondage/Votes': { en: 'Poll/Votes', es: 'Encuesta/Votos' },
  'Reviens plus tard': { en: 'Come back later', es: 'Vuelve más tarde' },
  'Niveau 2 requis': { en: 'Level 2 required', es: 'Nivel 2 requerido' },
  'Sélection une option': { en: 'Select an option', es: 'Selecciona una opción' },
  Annuler: { en: 'Cancel', es: 'Cancelar' },
  Voter: { en: 'Vote', es: 'Votar' },
  Votes: { en: 'Votes', es: 'Votos' },
  Accéder: { en: 'Open', es: 'Acceder' },
  Vocal: { en: 'Voice note', es: 'Nota de voz' },
  'Lien Copier': { en: 'Link copied', es: 'Enlace copiado' },
  'Tu as déjà voté reviens après pour les résultats !': { en: 'You already voted, come back later for the results!', es: '¡Ya has votado, vuelve más tarde para ver los resultados!' },

  // ── Settings ──
  Interface: { en: 'Interface', es: 'Interfaz' },
  'Mode auto': { en: 'Auto mode', es: 'Modo automático' },
  'Mode clair': { en: 'Light mode', es: 'Modo claro' },
  'Mode sombre': { en: 'Dark mode', es: 'Modo oscuro' },
  Langue: { en: 'Language', es: 'Idioma' },
  Gadget: { en: 'Gadgets', es: 'Gadgets' },
  'Mon smartphone': { en: 'My smartphone', es: 'Mi smartphone' },
  Extraction: { en: 'Extraction', es: 'Extracción' },
  General: { en: 'General', es: 'General' },
  Support: { en: 'Support', es: 'Soporte' },
  "Conditions d'utilisation": { en: 'Terms of use', es: 'Condiciones de uso' },
  'Inviter des amis': { en: 'Invite friends', es: 'Invitar amigos' },
  'Lien copié': { en: 'Link copied', es: 'Enlace copiado' },
  'Montée en niveau 3 réussie !': { en: 'Upgraded to level 3!', es: '¡Subida al nivel 3 con éxito!' },
  'Échec de montée en niveau 3': { en: 'Level 3 upgrade failed', es: 'Error al subir al nivel 3' },

  // ── Divers (sheets provisoires / App) ──
  'Route FlutterFlow :': { en: 'FlutterFlow route: ', es: 'Ruta FlutterFlow: ' },
  Offre: { en: 'Offer', es: 'Oferta' },
}

let current = 'fr'
const listeners = new Set()

export function getLanguage() {
  return current
}

const STORAGE_KEY = 'lvup_language'
const canStore = typeof window !== 'undefined' && !!window.localStorage
// langue enregistrée (l'app Flutter la garde dans les réglages)
if (canStore) {
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (saved && LANGUAGES.some((l) => l.code === saved)) current = saved
}

/** setAppLanguage(context, 'fr' | 'en' | 'es') */
export function setAppLanguage(code) {
  if (!code || code === current) return
  current = code
  if (canStore) window.localStorage.setItem(STORAGE_KEY, code)
  listeners.forEach((fn) => fn(code))
}

export function useLanguage() {
  const [lang, setLang] = useState(current)
  useEffect(() => {
    listeners.add(setLang)
    return () => listeners.delete(setLang)
  }, [])
  return lang
}

/** Traduction de la langue courante (fr = texte d'origine) */
//  Interpolation simple : t('Niveau {n} requis', { n: 2 })
const fill = (str, vars) =>
  vars ? str.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m)) : str

//  Les données utilisent parfois l'apostrophe droite, le Dart l'apostrophe courbe :
//  on tente les deux écritures avant de renoncer.
const lookup = (fr, lang) =>
  DICT[fr]?.[lang] ?? DICT[fr.replace(/'/g, '\u2019')]?.[lang] ?? DICT[fr.replace(/\u2019/g, "'")]?.[lang]

export function t(fr, vars) {
  if (typeof fr !== 'string') return fr
  const out = current === 'fr' ? fr : lookup(fr, current) ?? fr
  return fill(out, vars)
}

/** Hook pratique : renvoie une fonction t re-rendue à chaque changement */
export function useT() {
  const lang = useLanguage()
  return (fr, vars) => fill(lang === 'fr' || typeof fr !== 'string' ? fr : lookup(fr, lang) ?? fr, vars)
}
