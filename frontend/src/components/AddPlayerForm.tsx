import { useEffect, useState, type FormEvent } from 'react'
import type { Texts } from '../i18n'

const AVATARS = ['🦊', '🐻', '🐼', '🐰', '🐯', '🦁', '🐸', '🐵', '🐨', '🦄']

interface Props {
  t: Texts
  onSave: (name: string, avatar: string, photo: File | null) => Promise<void>
  onCancel: () => void
}

export function AddPlayerForm({ t, onSave, onCancel }: Props) {
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[0])
  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!photo) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    try {
      await onSave(name.trim(), avatar, photo)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="panel add-player" onSubmit={submit}>
      <h2>{t.addPlayer}</h2>
      <label className="field">
        <span>{t.name}</span>
        <input value={name} maxLength={50} autoFocus onChange={(e) => setName(e.target.value)} />
      </label>

      <label className="photo-picker">
        {preview ? <img src={preview} alt="" className="avatar" /> : <span className="avatar avatar-emoji">📷</span>}
        <span>{t.takePhoto}</span>
        <input
          type="file"
          accept="image/*"
          capture="user"
          hidden
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
        />
      </label>

      {!photo && (
        <>
          <p className="muted">{t.orAvatar}</p>
          <div className="avatar-choices">
            {AVATARS.map((a) => (
              <button
                type="button"
                key={a}
                className={`avatar-choice ${a === avatar ? 'selected' : ''}`}
                onClick={() => setAvatar(a)}
              >
                {a}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="row">
        <button type="button" className="btn secondary" onClick={onCancel}>
          {t.cancel}
        </button>
        <button type="submit" className="btn primary" disabled={!name.trim() || saving}>
          {t.save}
        </button>
      </div>
    </form>
  )
}
