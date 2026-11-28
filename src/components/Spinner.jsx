import { useEffect, useState } from 'react'

// ─────────────────────────────────────────────────────────────
//  SpinKitFadingFour — 4 carrés qui apparaissent/disparaissent
//  (équivalent du spinner FlutterFlow utilisé pendant les
//   StreamBuilder : couleur primary, 50×50)
// ─────────────────────────────────────────────────────────────
export default function SpinKitFadingFour({ size = 50, color = '#0090FF' }) {
  const cell = size / 2 - size * 0.06
  const gap = size * 0.12
  return (
    <div
      className="flex items-center justify-center"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Chargement"
    >
      <style>{`
        @keyframes ff-fading-four {
          0%, 70%, 100% { opacity: 1 }
          35% { opacity: .15 }
        }
      `}</style>
      <div className="grid grid-cols-2" style={{ gap }}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            style={{
              width: cell,
              height: cell,
              background: color,
              borderRadius: 2,
              animation: 'ff-fading-four 1.2s infinite ease-in-out',
              animationDelay: `${[0, 0.6, 0.9, 0.3][i]}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * Simule le temps de réponse du StreamBuilder Firestore :
 * affiche le spinner puis les données (aucun faux délai en prod :
 * passer `loading={false}`).
 */
export function useStreamData(value, delay = 350) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return ready ? value : null
}
