import type { CSSProperties } from 'react'
import type { Card, CardMode } from '../types'
import { Picture } from './Picture'

interface Props {
  card: Card
  mode: CardMode
  flipped: boolean
  shake: boolean
  celebrate: boolean
  /** Bokstaven som ljudas just nu (lyser), annars null. */
  litLetter?: number | null
  onLetter?: (letter: string, index: number) => void
  onSoundOut?: () => void
  soundOutLabel?: string
}

function Letters({ word, lit, onLetter, onSoundOut, soundOutLabel }: {
  word: string
  /** Index för bokstaven som ljudas just nu (lyser), annars null. */
  lit: number | null
  onLetter?: (letter: string, index: number) => void
  onSoundOut?: () => void
  soundOutLabel?: string
}) {
  return (
    <>
      {/* Antalet tecken styr textstorleken så att ordet alltid får plats på en rad. */}
      <span className="word" style={{ '--len': Math.max(3, [...word].length) } as CSSProperties}>
        {[...word].map((ch, i) => (
          <span
            key={i}
            className={`letter c${i % 5} ${lit === i ? 'lit' : ''} ${onLetter ? 'tappable' : ''}`}
            onClick={
              onLetter
                ? (e) => {
                    // Ett tryck på en bokstav säger dess ljud och vänder inte kortet.
                    e.stopPropagation()
                    onLetter(ch, i)
                  }
                : undefined
            }
          >
            {ch}
          </span>
        ))}
      </span>
      {onSoundOut && (
        <button
          className="sound-out-btn"
          aria-label={soundOutLabel}
          title={soundOutLabel}
          onClick={(e) => {
            e.stopPropagation()
            onSoundOut()
          }}
        >
          🔊
        </button>
      )}
    </>
  )
}

/**
 * Kortet vänds med en 3D-animation.
 * TEXT-läge: ordet på framsidan, bilden på baksidan. SYMBOL-läge: bilden på framsidan, ordet på baksidan.
 */
export function WordCard({ card, mode, flipped, shake, celebrate, litLetter = null, onLetter, onSoundOut, soundOutLabel }: Props) {
  const wordSide = (
    <Letters word={card.word} lit={litLetter} onLetter={onLetter} onSoundOut={onSoundOut} soundOutLabel={soundOutLabel} />
  )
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
