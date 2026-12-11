import type { Texts } from '../i18n'

const STEPS = 5
const STEP_W = 17
const STEP_H = 8
const BASE_H = 10
const WIDTH = STEPS * STEP_W
const HEIGHT = BASE_H + STEPS * STEP_H + 2

/**
 * Nivån som en trappa med fem steg. Stegen upp till nivån är ifyllda och steget för aktuell nivå
 * är starkast och har siffran inuti. Med {@code onSelect} går stegen att trycka på: steget blir den nya nivån.
 */
export function LevelStairs({ level, t, size = 1, onSelect }: {
  level: number
  t: Texts
  size?: number
  onSelect?: (level: number) => void
}) {
  return (
    <svg
      className={`level-stairs ${onSelect ? 'selectable' : ''}`}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width={WIDTH * 1.1 * size}
      height={HEIGHT * 1.1 * size}
      role={onSelect ? 'group' : 'img'}
      aria-label={`${t.level} ${level}`}
    >
      <title>{`${t.level} ${level}`}</title>
      {Array.from({ length: STEPS }, (_, i) => {
        const step = i + 1
        const h = BASE_H + step * STEP_H
        const x = i * STEP_W
        const y = HEIGHT - h - 1
        const state = step === level ? 'current' : step < level ? 'done' : 'todo'
        return (
          <g
            key={step}
            className={`stair ${state}`}
            role={onSelect ? 'button' : undefined}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={onSelect ? `${t.level} ${step}` : undefined}
            aria-pressed={onSelect ? step === level : undefined}
            onClick={onSelect ? () => onSelect(step) : undefined}
            onKeyDown={
              onSelect
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSelect(step)
                    }
                  }
                : undefined
            }
          >
            {onSelect && (
              // Osynlig tryckyta över hela stegets bredd och trappans höjd, så att även de låga stegen är lätta att träffa.
              <rect className="stair-hit" x={x} y={0} width={STEP_W} height={HEIGHT} fill="transparent" />
            )}
            <rect x={x + 0.5} y={y} width={STEP_W - 1} height={h} rx={3} />
            {step === level && (
              <text x={x + STEP_W / 2} y={y + 12} textAnchor="middle">
                {step}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
