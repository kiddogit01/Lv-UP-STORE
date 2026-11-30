// AbonnementsModel — état local conforme à abonnements_model.dart.
import { useState } from 'react'

export function useAbonnementsModel() {
  const [niveau1, setNiveau1] = useState(null)
  const [niveau2, setNiveau2] = useState(null)
  const [niveau3, setNiveau3] = useState(null)

  return {
    niveau1, setNiveau1,
    niveau2, setNiveau2,
    niveau3, setNiveau3,
  }
}
