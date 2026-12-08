import type { HintOption } from '../types'
import { Picture } from './Picture'

interface Props {
  title: string
  options: HintOption[]
  wrongIds: Set<number>
  correctId: number | null
  disabled: boolean
  onPick: (option: HintOption) => void
}

/** Ledtrådsbilder som barnet kan klicka på. */
export function HintPanel({ title, options, wrongIds, correctId, disabled, onPick }: Props) {
  return (
    <div className="hint-panel">
      <p className="hint-title">{title}</p>
      <div className="hint-options">
        {options.map((o) => {
          const state = o.cardId === correctId ? 'correct' : wrongIds.has(o.cardId) ? 'wrong' : ''
          return (
            <button
              key={o.cardId}
              className={`hint-option ${o.word != null ? 'word-option' : ''} ${state}`}
              disabled={disabled || wrongIds.has(o.cardId)}
              onClick={() => onPick(o)}
            >
              {o.word != null ? <span className="hint-word">{o.word}</span> : <Picture value={o.image ?? '❓'} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
