import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import type { Texts } from '../i18n'
import type { AdminCard, Category, Language } from '../types'
import { CardForm } from './CardForm'
import { Picture } from './Picture'
import { alertUpper, confirmUpper } from '../ui'

interface Props {
  t: Texts
  language: Language
  categories: Category[]
  onBack: () => void
}

/** Administratörens kortlista: filtrera, skapa, ändra, ta bort och koppla foto till kort. */
export function AdminCards({ t, language, categories, onBack }: Props) {
  const [cards, setCards] = useState<AdminCard[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState(0)
  const [editing, setEditing] = useState<AdminCard | 'new' | null>(null)

  useEffect(() => {
    api
      .cards()
      .then(setCards)
      .catch(() => setError(t.error))
  }, [t])

  const categoryByCode = useMemo(() => new Map(categories.map((c) => [c.code, c])), [categories])

  /**
   * Sortering: kategori (i kategoriernas ordning), lägsta nivå och sedan ordet på administratörens språk
   * (svensk alfabetisk ordning med Å, Ä, Ö sist). Saknas ordet på språket används det andra språket.
   */
  const visible = useMemo(() => {
    const categoryOrder = new Map(categories.map((c, i) => [c.code, i]))
    const collator = new Intl.Collator(language === 'sv' ? 'sv-SE' : 'en-GB', { sensitivity: 'base', numeric: true })
    const word = (c: AdminCard) => c.words[language] ?? c.words.sv ?? c.words.en ?? ''
    return (cards ?? [])
      .filter((c) => (!category || c.category === category) && (!level || c.levels.includes(level)))
      .sort(
        (a, b) =>
          (categoryOrder.get(a.category) ?? 999) - (categoryOrder.get(b.category) ?? 999) ||
          (a.levels[0] ?? 0) - (b.levels[0] ?? 0) ||
          a.levels.length - b.levels.length ||
          collator.compare(word(a), word(b)) ||
          a.id - b.id,
      )
  }, [cards, categories, category, level, language])

  const replace = (card: AdminCard) =>
    setCards((list) => {
      if (!list) return [card]
      return list.some((c) => c.id === card.id) ? list.map((c) => (c.id === card.id ? card : c)) : [...list, card]
    })

  const remove = async (card: AdminCard) => {
    if (!confirmUpper(t.confirmDeleteCard(card.words[language] ?? card.words.sv ?? ''))) return
    try {
      await api.deleteCard(card.id)
      setCards((list) => list?.filter((c) => c.id !== card.id) ?? null)
    } catch {
      setError(t.error)
    }
  }

  /** Med kategori "alla" visas varje kategori som en egen grupp; listan är redan sorterad i kategoriernas ordning. */
  const groups = useMemo(() => {
    const result: { code: string; category: Category | undefined; cards: AdminCard[] }[] = []
    for (const c of visible) {
      const last = result[result.length - 1]
      if (last && last.code === c.category) last.cards.push(c)
      else result.push({ code: c.category, category: categoryByCode.get(c.category), cards: [c] })
    }
    return result
  }, [visible, categoryByCode])

  const renderCard = (c: AdminCard) => (
    <div key={c.id} className="admin-card">
      <button
        className={`admin-card-main ${c.playerId != null ? 'player-card' : ''}`}
        onClick={() => (c.playerId != null ? alertUpper(t.playerCardInfo) : setEditing(c))}
        title={c.playerId != null ? t.playerCardInfo : t.editCard}
      >
        <Picture value={c.image} alt={c.words[language]} className="admin-card-picture" />
        <span className="admin-card-word">{c.words[language] ?? '–'}</span>
        <span className="admin-card-word en">{c.words[language === 'sv' ? 'en' : 'sv'] ?? '–'}</span>
        <span className="admin-card-meta">
          <span title={categoryByCode.get(c.category)?.name}>{categoryByCode.get(c.category)?.icon ?? c.category}</span>
          {' · '}
          {t.level} {c.levels.join(', ')}
          {c.hasPhoto && ' · 📷'}
          {c.playerId != null && ' · 🧒'}
        </span>
      </button>
      {c.playerId == null && (
        <button className="delete-badge" aria-label={t.deletePlayer} onClick={() => void remove(c)}>
          ✕
        </button>
      )}
    </div>
  )

  return (
    <div className="admin-cards">
      <header className="admin-header">
        <button className="btn small" onClick={onBack}>
          ← {t.back}
        </button>
        <h1>{t.cards}</h1>
        <button className="btn primary small" onClick={() => setEditing('new')}>
          ＋ {t.newCard}
        </button>
      </header>

      <div className="filters">
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label={t.category}>
          <option value="">
            {t.category}: {t.all}
          </option>
          {categories.map((c) => (
            <option key={c.code} value={c.code}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
        <select value={level} onChange={(e) => setLevel(Number(e.target.value))} aria-label={t.level}>
          <option value={0}>
            {t.level}: {t.all}
          </option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {t.level} {n}
            </option>
          ))}
        </select>
        {cards && <span className="muted">{t.cardCount(visible.length)}</span>}
      </div>

      {error && <p className="error">{error}</p>}
      {!cards && !error && <p className="muted">{t.loading}</p>}
      {cards && visible.length === 0 && <p className="muted">{t.noMatchingCards}</p>}

      {category ? (
        <div className="card-grid">{visible.map(renderCard)}</div>
      ) : (
        groups.map((g) => (
          <section key={g.code} className="card-group">
            <h2 className="card-group-title">
              <span aria-hidden>{g.category?.icon}</span> {g.category?.name ?? g.code}
              <span className="card-group-count">{g.cards.length}</span>
            </h2>
            <div className="card-grid">{g.cards.map(renderCard)}</div>
          </section>
        ))
      )}

      {editing && (
        <CardForm
          t={t}
          card={editing === 'new' ? null : editing}
          categories={categories}
          defaultCategory={category}
          defaultLevel={level || 1}
          onSaved={replace}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
