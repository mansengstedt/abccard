import { useEffect, useState, type FormEvent } from 'react'
import { api, ApiError } from '../api'
import type { Texts } from '../i18n'
import type { AdminCard, Category } from '../types'
import { Picture } from './Picture'

interface Props {
  t: Texts
  /** null = nytt kort */
  card: AdminCard | null
  categories: Category[]
  defaultCategory: string
  defaultLevel: number
  onSaved: (card: AdminCard) => void
  onClose: () => void
}

/** Skapa eller ändra ett kort, inklusive att koppla ett foto till det. */
export function CardForm({ t, card, categories, defaultCategory, defaultLevel, onSaved, onClose }: Props) {
  const [sv, setSv] = useState(card?.words.sv ?? '')
  const [en, setEn] = useState(card?.words.en ?? '')
  const [level, setLevel] = useState(card?.level ?? defaultLevel)
  const [category, setCategory] = useState(card?.category ?? (defaultCategory || 'OTHER'))
  const [emoji, setEmoji] = useState(card?.emoji ?? '🖼️')
  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [removePhoto, setRemovePhoto] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  /** Kortet efter första lyckade sparning, så att ett nytt försök uppdaterar i stället för att skapa en kopia. */
  const [savedCard, setSavedCard] = useState<AdminCard | null>(card)

  useEffect(() => {
    if (!photo) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  const shownImage = preview ?? (savedCard?.hasPhoto && !removePhoto ? savedCard.image : emoji)
  const hasPhoto = !!photo || (!!savedCard?.hasPhoto && !removePhoto)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    let saved: AdminCard
    try {
      const input = { level, category, image: emoji.trim() || '🖼️', words: { sv: sv.trim(), en: en.trim() } }
      saved = savedCard ? await api.updateCard(savedCard.id, input) : await api.createCard(input)
      setSavedCard(saved)
      onSaved(saved)
    } catch {
      setError(t.error)
      setBusy(false)
      return
    }
    try {
      if (photo) saved = await api.setCardPhoto(saved.id, photo)
      else if (removePhoto && saved.hasPhoto) saved = await api.deleteCardPhoto(saved.id)
      onSaved(saved)
      onClose()
    } catch (err) {
      // Kortet finns redan; låt dialogen vara öppen så att man kan välja en annan bild.
      setError(err instanceof ApiError && err.status === 413 ? t.photoTooLarge : t.photoFailed)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="panel card-form" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{savedCard ? t.editCard : t.newCard}</h2>

        <div className="card-form-preview">
          <Picture value={shownImage} className="card-form-picture" />
          <div className="card-form-photo">
            <label className="btn secondary small">
              📷 {hasPhoto ? t.changePhoto : t.addPhoto}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  setPhoto(e.target.files?.[0] ?? null)
                  setRemovePhoto(false)
                }}
              />
            </label>
            {hasPhoto && (
              <button
                type="button"
                className="btn link"
                onClick={() => {
                  setPhoto(null)
                  setRemovePhoto(true)
                }}
              >
                {t.deletePhoto}
              </button>
            )}
          </div>
        </div>

        <label className="field">
          <span>{t.wordSv}</span>
          <input value={sv} maxLength={100} onChange={(e) => setSv(e.target.value.toUpperCase())} />
        </label>
        <label className="field">
          <span>{t.wordEn}</span>
          <input value={en} maxLength={100} onChange={(e) => setEn(e.target.value.toUpperCase())} />
        </label>

        <div className="field-row">
          <label className="field">
            <span>{t.category}</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{t.level}</span>
            <select value={level} onChange={(e) => setLevel(Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>{t.emoji}</span>
          <input value={emoji} maxLength={20} onChange={(e) => setEmoji(e.target.value)} />
        </label>

        {error && <p className="error">{error}</p>}
        <div className="row">
          <button type="button" className="btn secondary" onClick={onClose}>
            {t.cancel}
          </button>
          <button type="submit" className="btn primary" disabled={busy || (!sv.trim() && !en.trim())}>
            {t.save}
          </button>
        </div>
      </form>
    </div>
  )
}
