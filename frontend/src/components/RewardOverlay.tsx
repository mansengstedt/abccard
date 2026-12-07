import type { Reward } from '../types'
import { Picture } from './Picture'

export function RewardOverlay({ reward, title, buttonText, onClose }: {
  reward: Reward
  title: string
  buttonText: string
  onClose: () => void
}) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="reward-box" onClick={(e) => e.stopPropagation()}>
        <div className="confetti" aria-hidden>
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} style={{ left: `${(i * 7.3) % 100}%`, animationDelay: `${(i % 5) * 0.15}s` }} />
          ))}
        </div>
        <h2>{title}</h2>
        <Picture value={reward.image} alt={reward.name} className="reward-picture" />
        <p className="reward-name">{reward.name}</p>
        <button className="btn primary big" onClick={onClose}>
          {buttonText}
        </button>
      </div>
    </div>
  )
}
