import type { CSSProperties } from 'react'
import type { Card, CardMode } from '../types'
import { Picture } from './Picture'

interface Props {
  card: Card
  mode: CardMode
  flipped: boolean
  shake: boolean
  celebrate: boolean
}

function Letters({ word }: { word: string }) {
  return (
    /* Antalet tecken styr textstorleken så att ordet alltid får plats på en rad. */
    <span className="word" style={{ '--len': Math.max(3, [...word].length) } as CSSProperties}>
      {[...word].map((ch, i) => (
        <span key={i} className={`letter c${i % 5}`}>
          {ch}
        </span>
      ))}
    </span>
  )
}

/**
 * Kortet vänds med en 3D-animation.
 * TEXT-läge: ordet på framsidan, bilden på baksidan. SYMBOL-läge: bilden på framsidan, ordet på baksidan.
 */
export function WordCard({ card, mode, flipped, shake, celebrate }: Props) {
  const wordSide = <Letters word={card.word} />
  const pictureSide = (
    <>
      <Picture value={card.image} alt={mode === 'TEXT' ? card.word : ''} className="card-picture" />
      {mode === 'TEXT' && <span className="back-word">{card.word}</span>}
    </>
  )
  const [front, back] = mode === 'TEXT' ? [wordSide, pictureSide] : [pictureSide, wordSide]
  return (
    <div className={`card-scene ${shake ? 'shake' : ''} ${celebrate ? 'celebrate' : ''}`}>
      <div className={`card ${flipped ? 'flipped' : ''}`}>
        <div className="card-face card-front" aria-hidden={flipped}>
          {front}
        </div>
        <div className="card-face card-back" aria-hidden={!flipped}>
          {back}
        </div>
      </div>
    </div>
  )
}
