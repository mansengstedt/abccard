import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Texts } from '../i18n'
import type { Category } from '../types'
import { toggleCategory } from './SettingsPanel'

/** Så länge man håller inne kategorisymbolerna innan kategorimenyn öppnas. */
const HOLD_MS = 600

/** Bokstäver ingår inte i "Alla" (samma regel som i backend, GameService.nextCard). */
const LETTERS = 'LETTERS'

/**
 * Valda kategoriers symboler i spelets toppfält. Med counts (kategorikod → antal kort på vald nivå) får varje symbol
 * en liten siffra i hörnet; en kategori utan kort på nivån visar 0. Är "Alla" vald visas 🗂️ med det totala antalet.
 * <p>
 * Med onChange: håll inne (0,6 s, en ring fylls) så öppnas en meny med alla kategorier, samma val som i
 * inställningarna (Alla eller en eller flera kategorier). Menyn är öppen tills man trycker utanför, på ✔️ eller Escape,
 * så att flera kategorier kan väljas i följd. Tangentbord: Enter/mellanslag öppnar menyn.
 */
export function CategoryIcons({
  selected,
  categories,
  counts,
  t,
  onChange,
}: {
  selected: string[]
  categories: Category[]
  counts?: Record<string, number> | null
  t?: Texts
  onChange?: (categories: string[]) => void
}) {
  const [pressing, setPressing] = useState(false)
  const [open, setOpen] = useState(false)
  const [menuTop, setMenuTop] = useState(0)
  const holdTimer = useRef<number | undefined>(undefined)
  const box = useRef<HTMLSpanElement>(null)
  const editable = !!onChange && !!t

  useEffect(() => () => window.clearTimeout(holdTimer.current), [])

  // Ett tryck utanför eller Escape stänger menyn. Undantag: trappan (nivåvalet) i toppfältet. Där byts nivån och menyn
  // står kvar; siffrorna uppdateras eftersom counts hämtas om för den nya nivån.
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent) {
        if (e.key === 'Escape') setOpen(false)
        return
      }
      const target = e.target as Element | null
      if (box.current?.contains(target) || target?.closest?.('.level-stairs')) return
      setOpen(false)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', close)
    }
  }, [open])

  const openMenu = () => {
    // Menyn ligger fast i fönstret, under toppfältet, och använder hela bredden (många kategorier, smal iPhone).
    const rect = box.current?.getBoundingClientRect()
    setMenuTop(rect ? rect.bottom + 8 : 60)
    setOpen(true)
  }

  const start = () => {
    if (!editable || open) return
    setPressing(true)
    window.clearTimeout(holdTimer.current)
    holdTimer.current = window.setTimeout(() => {
      setPressing(false)
      openMenu()
    }, HOLD_MS)
  }

  const end = () => {
    window.clearTimeout(holdTimer.current)
    setPressing(false)
  }

  const countOf = (code: string) => (counts ? (counts[code] ?? 0) : null)
  const allCount = counts
    ? Object.entries(counts).reduce((sum, [code, n]) => (code === LETTERS ? sum : sum + n), 0)
    : null

  const shown = categories.filter((c) => selected.includes(c.code))
  // Utan meny och med "Alla" visas inget, som tidigare.
  if (shown.length === 0 && !editable) return null

  const badge = (count: number | null) =>
    count !== null && <span className={`category-count ${count === 0 ? 'empty' : ''}`}>{count}</span>

  const icons =
    shown.length === 0 ? (
      <span className="category-icon" role="img" aria-label={t?.all} title={t?.all}>
        🗂️
        {badge(allCount)}
      </span>
    ) : (
      shown.map((c) => {
        const count = countOf(c.code)
        const label = count === null ? c.name : `${c.name}: ${count}`
        return (
          <span key={c.code} className="category-icon" role="img" aria-label={label} title={label}>
            {c.icon}
            {badge(count)}
          </span>
        )
      })
    )

  if (!editable) return <span className="category-icons">{icons}</span>

  return (
    <span className="category-quick" ref={box}>
      <span
        className={`category-icons holdable ${pressing ? 'pressing' : ''}`}
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.categories} · ${t.holdForCategories}`}
        title={t.holdForCategories}
        style={{ '--hold': `${HOLD_MS}ms` } as CSSProperties}
        onPointerDown={start}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            if (open) setOpen(false)
            else openMenu()
          }
        }}
      >
        {icons}
      </span>
      {open && (
        <div className="category-menu" role="menu" aria-label={t.categories} style={{ top: menuTop }}>
          <div className="category-menu-head">
            <span className="category-menu-title">{t.categories}</span>
            <button className="btn small" aria-label={t.done} title={t.done} onClick={() => setOpen(false)}>
              ✔️
            </button>
          </div>
          <div className="segmented category-menu-list">
            <button
              role="menuitemcheckbox"
              aria-checked={selected.length === 0}
              className={selected.length === 0 ? 'active' : ''}
              onClick={() => onChange([])}
            >
              {t.all}
              {allCount !== null && <span className="category-menu-count">{allCount}</span>}
            </button>
            {categories.map((c) => {
              const count = countOf(c.code)
              return (
                <button
                  key={c.code}
                  role="menuitemcheckbox"
                  aria-checked={selected.includes(c.code)}
                  className={`${selected.includes(c.code) ? 'active' : ''} ${count === 0 ? 'no-cards' : ''}`}
                  onClick={() => onChange(toggleCategory(selected, c.code, categories))}
                >
                  <span aria-hidden>{c.icon}</span> {c.name}
                  {count !== null && <span className="category-menu-count">{count}</span>}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </span>
  )
}
