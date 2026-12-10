import { useEffect, useRef, type CSSProperties } from 'react'
import type { Reward } from '../types'
import { Picture } from './Picture'

/**
 * Platser i presentvärlden: x i procent av bredden, y = höjd över marken i procent. Flygande saker
 * (ballong, drake) får platser högre upp. Fler presenter än platser läggs i ett nytt, lite mindre lager.
 */
const SLOTS: [number, number][] = [
  [10, 8], [88, 12], [32, 4], [62, 10], [20, 30], [76, 34], [46, 16], [94, 40],
  [4, 22], [54, 38], [38, 28], [70, 4], [26, 12], [84, 24], [58, 26], [14, 44],
]
const FLYING = new Set(['🎈', '🪁', '🌟', '🦋', '🐦', '✨'])

function place(index: number, image: string): CSSProperties {
  const [x, y] = SLOTS[index % SLOTS.length]
  const layer = Math.floor(index / SLOTS.length)
  const lift = FLYING.has(image) ? 30 : 0
  return {
    left: `${Math.min(96, x + layer * 3)}%`,
    bottom: `${Math.min(70, y + lift + layer * 6)}%`,
    '--scale': Math.max(0.6, 1 - layer * 0.15),
  } as CSSProperties
}

/**
 * Barnets presentvärld: en liten trädgård där varje present får en egen plats, i stället för en rad på en hylla.
 * Stjärnorna ovanför visar hur nära nästa present man är; en ny stjärna "poppar" när den tänds,
 * och den senaste presenten studsar in när presentrutan stängs.
 */
export function RewardShelf({ title, rewards, progress, goal, arrivedId }: {
  title: string
  rewards: Reward[]
  progress: number
  goal: number
  /** Presenten som just kom till världen (studsar in), annars null. */
  arrivedId?: number | null
}) {
  const previous = useRef(progress)
  const grew = progress > previous.current
  useEffect(() => {
    previous.current = progress
  }, [progress])

  return (
    <footer className="shelf">
      {goal > 0 && (
        <div className="progress" aria-label={`${progress}/${goal}`}>
          {Array.from({ length: goal }, (_, i) => (
            <span key={`${i}-${i === progress - 1 && grew ? progress : 0}`} className={`star ${i < progress ? 'on' : ''} ${i === progress - 1 && grew ? 'pop' : ''}`}>
              ★
            </span>
          ))}
        </div>
      )}
      <div className="reward-scene" role="img" aria-label={`${title}: ${rewards.map((r) => r.name).join(', ')}`} title={title}>
        <span className="scene-sun" aria-hidden />
        <span className="scene-ground" aria-hidden />
        {rewards.map((r, i) => (
          <span
            key={r.id === arrivedId ? `${r.id}-new` : r.id}
            className={`scene-item ${r.id === arrivedId ? 'arrive' : ''}`}
            style={place(i, r.image)}
            title={r.name}
          >
            <Picture value={r.image} alt={r.name} />
          </span>
        ))}
      </div>
    </footer>
  )
}
