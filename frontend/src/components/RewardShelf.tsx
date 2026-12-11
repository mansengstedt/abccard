import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Reward, RewardWorld } from '../types'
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

/** Hur varje sorts present rör sig i världen. Okända presenter "andas" lugnt. */
const MOTIONS: Record<string, string> = {
  '🎈': 'bob', '🪁': 'sway', '🐞': 'crawl', '🦄': 'hop', '🌟': 'twinkle', '👑': 'twinkle', '🏆': 'twinkle',
  '🧸': 'wiggle', '🍭': 'spin', '🎁': 'wiggle',
}

function place(index: number, image: string): CSSProperties {
  const [x, y] = SLOTS[index % SLOTS.length]
  const layer = Math.floor(index / SLOTS.length)
  const lift = FLYING.has(image) ? 30 : 0
  return {
    left: `${Math.min(96, x + layer * 3)}%`,
    bottom: `${Math.min(70, y + lift + layer * 6)}%`,
    '--scale': Math.max(0.6, 1 - layer * 0.15),
    // Olika takt och start per present, så att de inte rör sig i takt med varandra.
    '--motion-delay': `${-((index * 0.73) % 3).toFixed(2)}s`,
    '--motion-speed': `${(2.6 + (index % 4) * 0.45).toFixed(2)}s`,
  } as CSSProperties
}

/**
 * Varje värld: det som flyger förbi och dekorationer i bakgrunden (x i procent, höjd över marken i procent,
 * storlek relativt presenterna). Färger, mark, sol, moln/bubblor/stjärnor sätts i CSS (.world-<namn>).
 */
const WORLDS: Record<RewardWorld, { flyer: string; decor: { emoji: string; x: number; y: number; size: number }[] }> = {
  GARDEN: { flyer: '🐦', decor: [{ emoji: '🌷', x: 24, y: 0, size: 0.8 }, { emoji: '🌻', x: 72, y: 0, size: 0.9 }] },
  SEA: {
    flyer: '🐟',
    decor: [
      { emoji: '🌿', x: 6, y: 0, size: 1.3 },
      { emoji: '🪸', x: 48, y: 0, size: 1 },
      { emoji: '🐚', x: 80, y: 2, size: 0.7 },
    ],
  },
  SPACE: { flyer: '🚀', decor: [{ emoji: '🪐', x: 82, y: 58, size: 1.3 }, { emoji: '🌙', x: 10, y: 62, size: 0.9 }] },
  CASTLE: { flyer: '🦅', decor: [{ emoji: '🏰', x: 86, y: 14, size: 2.2 }, { emoji: '🌳', x: 8, y: 6, size: 1.2 }] },
  JUNGLE: {
    flyer: '🦜',
    decor: [
      { emoji: '🌴', x: 5, y: 0, size: 1.9 },
      { emoji: '🌴', x: 93, y: 0, size: 1.7 },
      { emoji: '🌺', x: 42, y: 2, size: 0.7 },
    ],
  },
}

interface Tapped {
  id: number
  /** Räknas upp vid varje tryck, så att skuttet spelas om även på samma present. */
  n: number
}

/**
 * Själva världen: himmel, sol, moln som driver, en fågel som ibland flyger förbi, en kulle och presenterna.
 * Varje present rör sig efter sin sort; ett tryck får den att skutta, visar dess namn och låter appen säga det.
 */
function Scene({ world, rewards, arrivedId, large, onTapReward }: {
  world: RewardWorld
  rewards: Reward[]
  arrivedId?: number | null
  large?: boolean
  onTapReward: (r: Reward) => void
}) {
  const [tapped, setTapped] = useState<Tapped | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const tap = (r: Reward) => {
    setTapped((t) => ({ id: r.id, n: (t?.n ?? 0) + 1 }))
    onTapReward(r)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setTapped(null), 2200)
  }

  return (
    <>
      <span className="scene-sun" aria-hidden />
      <span className="scene-cloud cloud-a" aria-hidden />
      <span className="scene-cloud cloud-b" aria-hidden />
      <span className="scene-bird" aria-hidden>
        {WORLDS[world].flyer}
      </span>
      <span className="scene-ground" aria-hidden />
      {WORLDS[world].decor.map((d, i) => (
        <span
          key={i}
          className="scene-decor"
          aria-hidden
          style={{ left: `${d.x}%`, bottom: `${d.y}%`, '--decor-size': d.size } as CSSProperties}
        >
          {d.emoji}
        </span>
      ))}
      {rewards.map((r, i) => {
        const isTapped = tapped?.id === r.id
        return (
          <span
            key={r.id === arrivedId && !large ? `${r.id}-new` : r.id}
            className={`scene-item ${r.id === arrivedId && !large ? 'arrive' : ''}`}
            style={place(i, r.image)}
          >
            <span
              className={`item-motion ${MOTIONS[r.image] ?? 'breathe'}`}
              role="button"
              tabIndex={0}
              aria-label={r.name}
              onClick={(e) => {
                e.stopPropagation()
                tap(r)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  e.stopPropagation()
                  tap(r)
                }
              }}
            >
              <span key={isTapped ? `jump-${tapped?.n}` : 'still'} className={isTapped ? 'item-jump' : undefined}>
                <Picture value={r.image} alt={r.name} />
              </span>
            </span>
            {isTapped && <span className="item-label">{r.name}</span>}
          </span>
        )
      })}
    </>
  )
}

/**
 * Barnets presentvärld, en levande trädgård. Stjärnorna ovanför visar hur nära nästa present man är; en ny stjärna
 * "poppar" när den tänds, och den senaste presenten studsar in när presentrutan stängs. Ett tryck på en present
 * säger dess namn; ett tryck på världen öppnar den i helskärm.
 */
export function RewardShelf({ world = 'GARDEN', title, closeLabel, rewards, progress, goal, arrivedId, onSayName }: {
  /** Presentvärlden barnet har valt. */
  world?: RewardWorld
  title: string
  closeLabel: string
  rewards: Reward[]
  progress: number
  goal: number
  /** Presenten som just kom till världen (studsar in), annars null. */
  arrivedId?: number | null
  /** Säg presentens namn (när barnet trycker på den). */
  onSayName: (name: string) => void
}) {
  const previous = useRef(progress)
  const grew = progress > previous.current
  useEffect(() => {
    previous.current = progress
  }, [progress])
  const [open, setOpen] = useState(false)
  const tapReward = (r: Reward) => onSayName(r.name)

  return (
    <footer className="shelf">
      {goal > 0 && (
        <div className="progress" aria-label={`${progress}/${goal}`}>
          {Array.from({ length: goal }, (_, i) => (
            <span
              key={`${i}-${i === progress - 1 && grew ? progress : 0}`}
              className={`star ${i < progress ? 'on' : ''} ${i === progress - 1 && grew ? 'pop' : ''}`}
            >
              ★
            </span>
          ))}
        </div>
      )}
      <div
        className={`reward-scene world-${world.toLowerCase()}`}
        role="button"
        tabIndex={0}
        aria-label={title}
        title={title}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') setOpen(true)
        }}
      >
        <Scene world={world} rewards={rewards} arrivedId={arrivedId} onTapReward={tapReward} />
      </div>

      {open && (
        <div className="overlay world-overlay" onClick={() => setOpen(false)}>
          <div className="world-box" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
            <div className="world-head">
              <h2>{title}</h2>
              <button className="icon-btn" aria-label={closeLabel} onClick={() => setOpen(false)}>
                ✕
              </button>
            </div>
            <div className={`reward-scene large world-${world.toLowerCase()}`}>
              <Scene world={world} rewards={rewards} large onTapReward={tapReward} />
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}
