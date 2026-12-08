import { useState, type FormEvent } from 'react'
import { api, ApiError } from '../api'
import type { Texts } from '../i18n'
import type { Player } from '../types'
import { PlayerAvatar } from './PlayerAvatar'

interface Props {
  t: Texts
  player: Player
  photoVersion: number
  onLoggedIn: (admin: Player) => void
  onCancel: () => void
}

/** Lösenordsdialog när man klickar på administratörens foto. */
export function LoginDialog({ t, player, photoVersion, onLoggedIn, onCancel }: Props) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      onLoggedIn(await api.login(player.id, password))
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? t.wrongPassword : t.error)
      setPassword('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="overlay" onClick={onCancel}>
      <form className="panel login" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="login-head">
          <PlayerAvatar player={player} size={72} version={photoVersion} />
          <div>
            <h2>{player.name}</h2>
            <span className="muted">{t.admin}</span>
          </div>
        </div>
        <label className="field">
          <span>{t.password}</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            autoFocus
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="row">
          <button type="button" className="btn secondary" onClick={onCancel}>
            {t.cancel}
          </button>
          <button type="submit" className="btn primary" disabled={!password || busy}>
            {t.login}
          </button>
        </div>
      </form>
    </div>
  )
}
