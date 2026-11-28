// ─────────────────────────────────────────────────────────────
//  HeaderModel — traduction 1:1 de header_model.dart (confirmé)
// ─────────────────────────────────────────────────────────────
//  Dart (FlutterFlow)                     →  React
//  int? unreadCount = 0;  (état local)    →  unreadCount (useState(0))
//  int? unread;           (sortie d'action) →  unread (useState(null))
//  initState(BuildContext) {}             →  vide (rien à initialiser)
//  dispose() {}                           →  vide (React nettoie seul)
//
//  L'action [Custom Action - countUnreadNotifications] est déclenchée
//  par le widget (addPostFrameCallback), pas par le modèle :
//    _model.unread = await actions.countUnreadNotifications();
//    _model.unreadCount = _model.unread;
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react'

// ⚠️ MOCK — remplace par ta vraie requête (actions.countUnreadNotifications)
//    Le compteur vit en mémoire : markNotificationsRead() (action appelée
//    à l'ouverture de NotificationWidget) le remet à 0 et prévient le Header.
let unreadStore = 3
const listeners = new Set()

export async function countUnreadNotifications() {
  return unreadStore
}

/** actions.markNotificationsRead() */
export async function markNotificationsRead() {
  unreadStore = 0
  listeners.forEach((fn) => fn(0))
}

export function useHeaderModel() {
  // int? unreadCount = 0;
  const [unreadCount, setUnreadCount] = useState(0)
  // int? unread;   (résultat de l'action)
  const [unread, setUnread] = useState(null)

  // On component load action (SchedulerBinding.addPostFrameCallback)
  useEffect(() => {
    let alive = true
    countUnreadNotifications().then((n) => {
      if (!alive) return
      setUnread(n)          // _model.unread = ...
      setUnreadCount(n)     // _model.unreadCount = _model.unread
    })
    // markNotificationsRead() met à jour le badge en direct
    const onChange = (n) => { setUnread(n); setUnreadCount(n) }
    listeners.add(onChange)
    return () => { alive = false; listeners.delete(onChange) }
  }, [])

  return { unread, unreadCount }
}
