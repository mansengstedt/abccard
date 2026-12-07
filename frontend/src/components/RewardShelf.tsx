import type { Reward } from '../types'
import { Picture } from './Picture'

/** Barnets insamlade belöningar samt hur många rätt som återstår till nästa. */
export function RewardShelf({ title, rewards, progress, goal }: {
  title: string
  rewards: Reward[]
  progress: number
  goal: number
}) {
  return (
    <footer className="shelf">
      {goal > 0 && (
        <div className="progress" aria-label={`${progress}/${goal}`}>
          {Array.from({ length: goal }, (_, i) => (
            <span key={i} className={i < progress ? 'star on' : 'star'}>
              ★
            </span>
          ))}
        </div>
      )}
      {rewards.length > 0 && (
        <div className="shelf-items" title={title}>
          {rewards.map((r) => (
            <span key={r.id} className="shelf-item" title={r.name}>
              <Picture value={r.image} alt={r.name} />
            </span>
          ))}
        </div>
      )}
    </footer>
  )
}
