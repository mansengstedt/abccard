import { useState } from 'react'
import { api, ApiError } from '../api'
import { AVATARS } from '../avatars'
import type { Texts } from '../i18n'
import type { Player } from '../types'
import { PlayerAvatar } from './PlayerAvatar'

interface Props {
  t: Texts
  player: Player
  photoVersion: number
  onChanged: (player: Player) => void
  onClose: () => void
}

/** Byt profilbild: ladda upp/ta ett nytt foto eller välj en figur. */
export function ProfilePictureDialog({ t, player, photoVersion, onChanged, onClose }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = async (action: () => Promise<Player>) => {
    setBusy(true)
    setError(null)
    try {
      onChanged(await action())
      onClose()
    } catch (err) {
      setError(err instanceof ApiError && err.status === 413 ? t.photoTooLarge : t.error)
    } finally {
      setBusy(false)
    }
  }

  const chooseAvatar = (avatar: string) =>
    run(async () => {
      const updated = await api.updatePlayer(player.id, { avatar })
      return updated.hasPhoto ? api.deletePhoto(player.id) : updated
    })

  return (
    <div className="overlay" onClick={onClose}>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <h2>{t.changePicture}</h2>
        <div className="current-picture">
          <PlayerAvatar player={player} size={110} version={photoVersion} />
          <span className="player-name">{player.name}</span>
        </div>

        <label className={`photo-picker ${busy ? 'disabled' : ''}`}>
          <span className="avatar avatar-emoji small">📷</span>
          <span>{t.takePhoto}</span>
          <input
            type="file"
            accept="image/*"
            capture="user"
            hidden
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void run(() => api.updatePhoto(player.id, file))
            }}
          />
        </label>

        <p className="muted">{player.hasPhoto ? t.removePhoto : t.orAvatar}</p>
        <div className="avatar-choices">
          {AVATARS.map((a) => (
            <button
              type="button"
              key={a}
              disabled={busy}
              className={`avatar-choice ${!player.hasPhoto && a === player.avatar ? 'selected' : ''}`}
              onClick={() => void chooseAvatar(a)}
            >
              {a}
            </button>
          ))}
        </div>

        {error && <p className="error">{error}</p>}
        <div className="row">
          <button className="btn secondary" onClick={onClose}>
            {t.done}
          </button>
        </div>
      </div>
    </div>
  )
}
