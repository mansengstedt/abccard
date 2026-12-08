import { useState, type FormEvent } from 'react'
import { api, ApiError } from '../api'
import type { Texts } from '../i18n'

export function ChangePasswordDialog({ t, onClose }: { t: Texts; onClose: () => void }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await api.changePassword(current, next)
      setDone(true)
      setMessage(t.passwordChanged)
    } catch (err) {
      setMessage(err instanceof ApiError && err.status === 401 ? t.wrongPassword : t.error)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="panel" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{t.changePassword}</h2>
        <label className="field">
          <span>{t.currentPassword}</span>
          <input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        </label>
        <label className="field">
          <span>{t.newPassword}</span>
          <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        </label>
        {message && <p className={done ? 'muted' : 'error'}>{message}</p>}
        <div className="row">
          <button type="button" className="btn secondary" onClick={onClose}>
            {done ? t.done : t.cancel}
          </button>
          {!done && (
            <button type="submit" className="btn primary" disabled={!current || next.length < 6}>
              {t.save}
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
