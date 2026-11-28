// ─────────────────────────────────────────────────────────────
//  GameModel — traduction 1:1 de game_model.dart (confirmé)
// ─────────────────────────────────────────────────────────────
//  Dart (FlutterFlow)                  →  React
//  String? searchGame;                 →  searchGame (null = pas de filtre)
//  String searchCollection = '';       →  searchCollection ('' = Tous)
//  late HeaderModel headerModel;       →  <Header /> (composant, auto-cleanup)
//  FocusNode? textFieldFocusNode;      →  textFieldFocusNode (useRef)
//  TextEditingController? textController; → textController (ref + state)
//  String? Function(BuildContext,String?)? textControllerValidator;
//                                      →  textControllerValidator (optionnel)
//  dispose(): headerModel + focusNode + controller → cleanup useEffect
// ─────────────────────────────────────────────────────────────
import { useState, useRef, useEffect } from 'react'

export function useGameModel(initialCollection = '') {
  // Local state fields
  const [searchGame, setSearchGame] = useState(null)               // String? searchGame;
  const [searchCollection, setSearchCollection] = useState(initialCollection) // String searchCollection = '';

  // State fields for TextField widget
  const textFieldFocusNode = useRef(null)                          // FocusNode?
  const [textController, setTextController] = useState('')         // TextEditingController?
  const textControllerValidator = (ctx, val) => null               // validator (non défini dans le Dart)

  // onChanged + EasyDebounce(Duration(milliseconds: 300))
  // → _model.searchGame = _model.textController.text; safeSetState()
  const debounceRef = useRef(null)
  const onChanged = (raw) => {
    setTextController(raw)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => setSearchGame(raw), 300)
  }

  // dispose()
  useEffect(() => () => clearTimeout(debounceRef.current), [])

  return {
    searchGame, searchCollection, setSearchCollection,
    textController, onChanged, textFieldFocusNode, textControllerValidator,
  }
}
