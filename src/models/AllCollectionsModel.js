// ─────────────────────────────────────────────────────────────
//  AllCollectionsModel — copie exacte de all_collections_model.dart
// ─────────────────────────────────────────────────────────────
//  État local de la page :
//    String?  searchGame;
//    String   searchCollection = '';
//  Ces deux champs existent dans le modèle Dart mais **ne sont
//  utilisés nulle part** dans all_collections_widget.dart
//  (reliquat FlutterFlow : ils viennent de la recherche de jeux).
//  Ils sont donc reproduits à l'identique, sans effet sur l'UI.
//  initState / dispose : vides.
// ─────────────────────────────────────────────────────────────
import { useState } from 'react'

export function useAllCollectionsModel() {
  // Local state fields for this page.
  const [searchGame, setSearchGame] = useState(null)   // String? searchGame;
  const [searchCollection, setSearchCollection] = useState('') // String searchCollection = '';

  return { searchGame, setSearchGame, searchCollection, setSearchCollection }
}
