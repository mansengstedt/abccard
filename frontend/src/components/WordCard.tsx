import { useEffect, useRef, type CSSProperties } from 'react'
import type { Card, CardMode, Category } from '../types'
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
  /** Kortets kategori (symbol och namn), om den är känd. */
  category?: Category | null
  /** Visa kategorisymbolen uppe i vänstra hörnet. */
  showCategory?: boolean
  /** Ett långt tryck pågår i hörnet (en ring fylls). */
  categoryPressing?: boolean
  /** Långt tryck med mus i hörnet: slå av/på kategorivisningen. Pekskärm sköts av spelets kortgester. */
  onCategoryHold?: () => void
  categoryLabel?: string
}

/** Så länge musknappen hålls i hörnet innan kategorivisningen slås av/på (samma som långt tryck på kortet). */
export const CATEGORY_HOLD_MS = 600

/**
 * Hörnet uppe till vänster på kortet: kategorins symbol, eller ett osynligt tryckområde när den är dold. Ett långt tryck
 * här slår av/på visningen (data-category-zone känns igen av kortets pekgester i Game). Finns på båda sidor av kortet.
 */
function CategoryCorner({ category, shown, pressing, onHold, label }: {
  category?: Category | null
  shown: boolean
  pressing: boolean
  onHold?: () => void
  label?: string
}) {
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  if (!category) return null
  const stop = () => window.clearTimeout(timer.current)
  return (
    <span
      className={`card-category ${shown ? 'shown' : 'hidden'} ${pressing ? 'pressing' : ''}`}
      data-category-zone
      title={shown ? `${category.name} · ${label ?? ''}` : label}
      style={{ '--hold': `${CATEGORY_HOLD_MS}ms` } as CSSProperties}
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse' || !onHold) return
        stop()
        timer.current = window.setTimeout(onHold, CATEGORY_HOLD_MS)
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
    >
      {shown && (
        <span className="card-category-icon" role="img" aria-label={category.name}>
          {category.icon}
        </span>
      )}
    </span>
  )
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
export function WordCard({
  card, mode, flipped, shake, celebrate, litLetter = null, onLetter, onSoundOut, soundOutLabel,
  category, showCategory = true, categoryPressing = false, onCategoryHold, categoryLabel,
}: Props) {
  const corner = (
    <CategoryCorner
      category={category}
      shown={showCategory}
      pressing={categoryPressing}
      onHold={onCategoryHold}
      label={categoryLabel}
    />
  )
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
          {corner}
          {front}
        </div>
        <div className="card-face card-back" aria-hidden={!flipped}>
          {corner}
          {back}
        </div>
      </div>
    </div>
  )
}
