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

function place(index: number, image: string, slots: [number, number][] = SLOTS): CSSProperties {
  const [x, y] = slots[index % slots.length]
  const layer = Math.floor(index / slots.length)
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

/** Så många presenter blir en skattkista, och så många skattkistor blir en stor skattkista. */
export const PER_CHEST = 10
export const CHESTS_PER_BIG = 10

/**
 * Presenterna samlas i skattkistor: varje fullt tiotal presenter blir en skattkista och varje fullt tiotal skattkistor
 * en stor skattkista. Kvar som lösa presenter blir de senaste (antal % 10). Presenterna kommer i den ordning de fåtts.
 */
export function packRewards(rewards: Reward[]): { big: number; small: number; loose: Reward[] } {
  const n = rewards.length
  const chests = Math.floor(n / PER_CHEST)
  return {
    big: Math.floor(chests / CHESTS_PER_BIG),
    small: chests % CHESTS_PER_BIG,
    loose: rewards.slice(chests * PER_CHEST),
  }
}

/** Vilken kista (om någon) som blir full när barnet har fått totalt {@code total} presenter. */
export function chestFilledAt(total: number): 'small' | 'big' | null {
  if (total <= 0 || total % PER_CHEST !== 0) return null
  return total % (PER_CHEST * CHESTS_PER_BIG) === 0 ? 'big' : 'small'
}

/** Platserna för lösa presenter när det finns skattkistor: hörnet nere till vänster lämnas åt kistorna. */
const SLOTS_BESIDE_CHESTS: [number, number][] = SLOTS.filter(([x, y]) => !(x < 35 && y < 20))

/** Egen ritad skattkista (det finns ingen skattkista bland emojierna). Den stora har guldmynt och glitter på locket. */
export function TreasureChest({ big }: { big?: boolean }) {
  return (
    <svg className="chest-svg" viewBox="0 0 32 30" aria-hidden>
      {big && (
        <>
          <circle cx="11" cy="7" r="2.6" fill="#ffd23f" stroke="#b8860b" strokeWidth="0.7" />
          <circle cx="16" cy="5.5" r="2.8" fill="#ffe066" stroke="#b8860b" strokeWidth="0.7" />
          <circle cx="21" cy="7" r="2.6" fill="#ffd23f" stroke="#b8860b" strokeWidth="0.7" />
          <path d="M16 0.5 l0.8 1.8 1.8 0.8 -1.8 0.8 -0.8 1.8 -0.8 -1.8 -1.8 -0.8 1.8 -0.8z" fill="#fff6c2" />
        </>
      )}
      <path d="M2 15 V11 Q16 3 30 11 V15 Z" fill="#a8692c" stroke="#5c3a1a" strokeWidth="1" />
      <rect x="2" y="14" width="28" height="14" rx="1.8" fill="#8b5524" stroke="#5c3a1a" strokeWidth="1" />
      <rect x="7" y="8.7" width="3" height="18.8" fill="#f2c230" />
      <rect x="22" y="8.7" width="3" height="18.8" fill="#f2c230" />
      <rect x="2.5" y="14" width="27" height="2.6" fill="#f2c230" />
      <rect x="14" y="14" width="4" height="5.5" rx="1" fill="#ffd84a" stroke="#b8860b" strokeWidth="0.6" />
      <circle cx="16" cy="16.4" r="0.8" fill="#5c3a1a" />
    </svg>
  )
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
function Scene({ world, rewards, arrivedId, large, onTapReward, chestName, onSay }: {
  world: RewardWorld
  rewards: Reward[]
  arrivedId?: number | null
  large?: boolean
  onTapReward: (r: Reward) => void
  /** Namn på en skattkista (säg och visa vid tryck), t.ex. "Skattkista: 10 presenter". */
  chestName: (big: boolean) => string
  onSay: (text: string) => void
}) {
  const [tapped, setTapped] = useState<Tapped | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const markTapped = (id: number) => {
    setTapped((t) => ({ id, n: (t?.n ?? 0) + 1 }))
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setTapped(null), 2200)
  }
  const tap = (r: Reward) => {
    markTapped(r.id)
    onTapReward(r)
  }

  const { big, small, loose } = packRewards(rewards)
  const hasChests = big + small > 0
  // Den senaste presenten fyllde en kista: då är det kistan som studsar in i stället för presenten.
  const arrivedInChest = !large && arrivedId != null && loose.length === 0 && rewards.at(-1)?.id === arrivedId
  const newestIsBig = small === 0
  /** Skattkistor: först de stora, sedan de små, i en rad nere till vänster. Negativa id skiljer dem från presenter. */
  const chests = [
    ...Array.from({ length: big }, (_, i) => ({ id: -1000 - i, big: true, newest: arrivedInChest && newestIsBig && i === big - 1 })),
    ...Array.from({ length: small }, (_, i) => ({ id: -1 - i, big: false, newest: arrivedInChest && !newestIsBig && i === small - 1 })),
  ]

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
      {hasChests && (
        <span className="scene-chests">
          {chests.map((c) => {
            const isTapped = tapped?.id === c.id
            const name = chestName(c.big)
            const tapChest = () => {
              markTapped(c.id)
              onSay(name)
            }
            return (
              <span
                key={c.newest ? `${c.id}-new` : c.id}
                className={`scene-chest ${c.big ? 'big' : ''} ${c.newest ? 'arrive' : ''}`}
                role="button"
                tabIndex={0}
                aria-label={name}
                onClick={(e) => {
                  e.stopPropagation()
                  tapChest()
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    e.stopPropagation()
                    tapChest()
                  }
                }}
              >
                <span key={isTapped ? `jump-${tapped?.n}` : 'still'} className={isTapped ? 'item-jump' : undefined}>
                  <TreasureChest big={c.big} />
                </span>
                {isTapped && <span className="item-label">{name}</span>}
              </span>
            )
          })}
        </span>
      )}
      {loose.map((r, i) => {
        const isTapped = tapped?.id === r.id
        return (
          <span
            key={r.id === arrivedId && !large ? `${r.id}-new` : r.id}
            className={`scene-item ${r.id === arrivedId && !large ? 'arrive' : ''}`}
            style={place(i, r.image, hasChests ? SLOTS_BESIDE_CHESTS : SLOTS)}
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
 * Barnets presentvärld, en levande trädgård. Var tionde present samlas i en skattkista nere till vänster, och tio
 * skattkistor blir en stor skattkista (se packRewards). Stjärnorna ovanför visar hur nära nästa present man är; en ny stjärna
 * "poppar" när den tänds, och den senaste presenten studsar in när presentrutan stängs. Ett tryck på en present
 * säger dess namn; ett tryck på världen öppnar den i helskärm.
 */
export function RewardShelf({ world = 'GARDEN', title, closeLabel, rewards, progress, goal, arrivedId, onSayName, chestName }: {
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
  /** Namn på en skattkista (liten eller stor), visas och sägs vid tryck. */
  chestName: (big: boolean) => string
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
        <Scene world={world} rewards={rewards} arrivedId={arrivedId} onTapReward={tapReward} chestName={chestName} onSay={onSayName} />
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
              <Scene world={world} rewards={rewards} large onTapReward={tapReward} chestName={chestName} onSay={onSayName} />
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}
