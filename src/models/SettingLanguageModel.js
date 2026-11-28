// ─────────────────────────────────────────────────────────────
//  SettingLanguageModel — copie exacte de setting_language_model.dart
// ─────────────────────────────────────────────────────────────
//  Modèle VIDE :
//    • aucun champ d'état
//    • initState(BuildContext context) {}   → vide
//    • dispose() {}                        → vide
//
//  Rien à porter. La langue n'est pas un état du modèle : elle vient
//  de FFLocalizations (setAppLanguage / languageCode), reproduit ici
//  par le store `src/i18n.js` + le hook useLanguage().
//  `maybeDispose()` du widget n'a pas d'équivalent : le store est
//  global, il survit à la fermeture du sheet.
// ─────────────────────────────────────────────────────────────

// Hook conservé pour garder le miroir 1:1 avec le modèle Dart (aucun état).
export function useSettingLanguageModel() {
  return {}
}
