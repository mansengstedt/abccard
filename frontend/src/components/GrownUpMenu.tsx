import { useEffect, useRef, useState } from 'react'
import type { Texts } from '../i18n'
import type { Player } from '../types'

/** Så länge man håller inne ⋯ innan vuxenmenyn öppnas. Barn trycker kort och får inget. */
const HOLD_MS = 1500

/**
 * Vuxenmeny på startsidan: en liten, diskret ⋯ i övre högra hörnet som öppnas med ett långt tryck (en ring fylls).
 * Ett kort tryck visar bara "Håll inne för vuxenmenyn". Menyn innehåller "Ny spelare" (vem som helst som är vuxen,
 * ingen inloggning) och administratörens inloggning. Fungerar likadant med finger och mus (pointer events).
 */
export function GrownUpMenu({ t, admins, canAddPlayer, onAddPlayer, onAdmin }: {
  t: Texts
  admins: Player[]
  canAddPlayer: boolean
  onAddPlayer: () => void
  onAdmin: (admin: Player) => void
}) {
  const [pressing, setPressing] = useState(false)
  const [open, setOpen] = useState(false)
  const [hint, setHint] = useState(false)
  const holdTimer = useRef<number | undefined>(undefined)
  const hintTimer = useRef<number | undefined>(undefined)
  const fired = useRef(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(
    () => () => {
      window.clearTimeout(holdTimer.current)
      window.clearTimeout(hintTimer.current)
    },
    [],
  )

  // Ett tryck utanför eller Escape stänger menyn.
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', close)
    }
  }, [open])

  const start = () => {
    if (open) return
    fired.current = false
    setPressing(true)
    setHint(false)
    window.clearTimeout(holdTimer.current)
    holdTimer.current = window.setTimeout(() => {
      fired.current = true
      setPressing(false)
      setOpen(true)
    }, HOLD_MS)
  }

  const end = () => {
    window.clearTimeout(holdTimer.current)
    if (pressing && !fired.current) {
      // Kort tryck: bara en liten förklaring, ingen meny.
      setHint(true)
      window.clearTimeout(hintTimer.current)
      hintTimer.current = window.setTimeout(() => setHint(false), 2500)
    }
    setPressing(false)
  }

  return (
    <div className="grownup" ref={box}>
      <button
        className={`grownup-btn ${pressing ? 'pressing' : ''}`}
        aria-label={t.grownUpMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        title={t.holdForGrownUps}
        style={{ '--hold': `${HOLD_MS}ms` } as React.CSSProperties}
        onPointerDown={start}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          // Tangentbord: Enter/mellanslag öppnar direkt (tillgänglighet; små barn använder inte tangentbord).
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setOpen((o) => !o)
          }
        }}
      >
        ⋯
      </button>
      {hint && !open && (
        <span className="grownup-hint" role="status">
          {t.holdForGrownUps}
        </span>
      )}
      {open && (
        <div className="grownup-menu" role="menu" aria-label={t.grownUpMenu}>
          {canAddPlayer && (
            <button
              role="menuitem"
              className="grownup-item"
              onClick={() => {
                setOpen(false)
                onAddPlayer()
              }}
            >
              ＋ {t.addPlayer}
            </button>
          )}
          {admins.map((a) => (
            <button
              key={a.id}
              role="menuitem"
              className="grownup-item"
              onClick={() => {
                setOpen(false)
                onAdmin(a)
              }}
            >
              🔑 {t.admin}: {a.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
