// ─────────────────────────────────────────────────────────────
//  GameCollectionModel — d'après game_collection_model.dart
// ─────────────────────────────────────────────────────────────
//  Le modèle Dart est VIDE :
//    • aucun champ d'état
//    • initState(BuildContext context) {}   → vide
//    • dispose() {}                        → vide
//
//  Il n'y a donc rien à porter. Le seul « état » de la page est
//  le StreamBuilder sur `games` (game_collection == collection),
//  qui vit dans le composant et qui est simulé par useStreamData().
// ─────────────────────────────────────────────────────────────

// Hook conservé pour garder le miroir 1:1 avec le modèle Dart
// (aucun état → objet vide).
export function useGameCollectionModel() {
  return {}
}
