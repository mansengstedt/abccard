import type { Texts } from '../i18n'

const STEPS = 5
const STEP_W = 17
const STEP_H = 8
const BASE_H = 10
const WIDTH = STEPS * STEP_W
const HEIGHT = BASE_H + STEPS * STEP_H + 2

/**
 * Nivån som en trappa med fem steg. Stegen upp till nivån är ifyllda och steget för aktuell nivå
 * är starkast och har siffran inuti.
 */
export function LevelStairs({ level, t, size = 1 }: { level: number; t: Texts; size?: number }) {
  return (
    <svg
      className="level-stairs"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width={WIDTH * 1.1 * size}
      height={HEIGHT * 1.1 * size}
      role="img"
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
          <g key={step} className={`stair ${state}`}>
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
