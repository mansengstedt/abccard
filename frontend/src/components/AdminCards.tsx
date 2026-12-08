import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import type { Texts } from '../i18n'
import type { AdminCard, Category, Language } from '../types'
import { CardForm } from './CardForm'
import { Picture } from './Picture'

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

  const categoryName = useMemo(() => new Map(categories.map((c) => [c.code, c.name])), [categories])

  const visible = (cards ?? []).filter((c) => (!category || c.category === category) && (!level || c.level === level))

  const replace = (card: AdminCard) =>
    setCards((list) => {
      if (!list) return [card]
      return list.some((c) => c.id === card.id) ? list.map((c) => (c.id === card.id ? card : c)) : [...list, card]
    })

  const remove = async (card: AdminCard) => {
    if (!window.confirm(t.confirmDeleteCard(card.words[language] ?? card.words.sv ?? ''))) return
    try {
      await api.deleteCard(card.id)
      setCards((list) => list?.filter((c) => c.id !== card.id) ?? null)
    } catch {
      setError(t.error)
    }
  }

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
              {c.name}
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

      <div className="card-grid">
        {visible.map((c) => (
          <div key={c.id} className="admin-card">
            <button className="admin-card-main" onClick={() => setEditing(c)} title={t.editCard}>
              <Picture value={c.image} alt={c.words[language]} className="admin-card-picture" />
              <span className="admin-card-word">{c.words.sv ?? '–'}</span>
              <span className="admin-card-word en">{c.words.en ?? '–'}</span>
              <span className="admin-card-meta">
                {categoryName.get(c.category) ?? c.category} · {t.level} {c.level}
                {c.hasPhoto && ' · 📷'}
              </span>
            </button>
            <button className="delete-badge" aria-label={t.deletePlayer} onClick={() => void remove(c)}>
              ✕
            </button>
          </div>
        ))}
      </div>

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
