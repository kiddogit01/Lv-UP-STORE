// EmulatorDownloadModel — traduction de emulator_download_model.dart.
// Les champs searchGame / searchCollection existent dans FlutterFlow mais ne
// sont pas exploités par le widget exporté ; ils sont conservés ici tels quels.
import { useState } from 'react'

export function useEmulatorDownloadModel() {
  const [searchGame, setSearchGame] = useState(null)
  const [searchCollection, setSearchCollection] = useState('')
  const [interstitialShownAndroid, setInterstitialShownAndroid] = useState(null)
  const [interstitialShownFile1, setInterstitialShownFile1] = useState(null)
  const [interstitialShownFile2, setInterstitialShownFile2] = useState(null)

  return {
    searchGame, setSearchGame,
    searchCollection, setSearchCollection,
    interstitialShownAndroid, setInterstitialShownAndroid,
    interstitialShownFile1, setInterstitialShownFile1,
    interstitialShownFile2, setInterstitialShownFile2,
  }
}
