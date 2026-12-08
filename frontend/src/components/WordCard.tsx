import type { CSSProperties } from 'react'
import type { Card } from '../types'
import { Picture } from './Picture'

interface Props {
  card: Card
  flipped: boolean
  shake: boolean
  celebrate: boolean
}

/** Kortet: ordet med versaler på framsidan, bilden på baksidan. Vänds med en 3D-animation. */
export function WordCard({ card, flipped, shake, celebrate }: Props) {
  return (
    <div className={`card-scene ${shake ? 'shake' : ''} ${celebrate ? 'celebrate' : ''}`}>
      <div className={`card ${flipped ? 'flipped' : ''}`}>
        <div className="card-face card-front" aria-hidden={flipped}>
          {/* Antalet tecken styr textstorleken så att ordet alltid får plats på en rad. */}
          <span className="word" style={{ '--len': Math.max(3, [...card.word].length) } as CSSProperties}>
            {[...card.word].map((ch, i) => (
              <span key={i} className={`letter c${i % 5}`}>
                {ch}
              </span>
            ))}
          </span>
        </div>
        <div className="card-face card-back" aria-hidden={!flipped}>
          <Picture value={card.image} alt={card.word} className="card-picture" />
          <span className="back-word">{card.word}</span>
        </div>
      </div>
    </div>
  )
}
