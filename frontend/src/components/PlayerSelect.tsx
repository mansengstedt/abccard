import { useState } from 'react'
import type { Texts } from '../i18n'
import type { Player } from '../types'
import { AddPlayerForm } from './AddPlayerForm'
import { PlayerAvatar } from './PlayerAvatar'
import { confirmUpper } from '../ui'

interface Props {
  t: Texts
  players: Player[]
  maxPlayers: number
  /** Inloggad administratör, annars null. */
  admin: Player | null
  photoVersion: number
  onSelect: (player: Player) => void
  onCreate: (name: string, avatar: string, photo: File | null) => Promise<void>
  onDelete: (player: Player) => Promise<void>
  onChangePicture: (player: Player) => void
  onChangePassword: () => void
  onOpenCards: () => void
  onLogout: () => void
}

export function PlayerSelect(props: Props) {
  const { t, players, maxPlayers, admin, photoVersion } = props
  const children = players.filter((p) => !p.admin)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)
  const isEditing = editing && admin != null

  if (adding) {
    return (
      <AddPlayerForm
        t={t}
        onCancel={() => setAdding(false)}
        onSave={async (name, avatar, photo) => {
          await props.onCreate(name, avatar, photo)
          setAdding(false)
        }}
      />
    )
  }

  return (
    <section className="player-select">
      {admin && (
        <div className="admin-bar">
          <span>🔑 {t.loggedInAs(admin.name)}</span>
          <button className="btn small" onClick={props.onOpenCards}>
            🃏 {t.cards}
          </button>
          <button className="btn link" onClick={props.onChangePassword}>
            {t.changePassword}
          </button>
          <button className="btn small" onClick={props.onLogout}>
            {t.logout}
          </button>
        </div>
      )}

      <h1>{t.whoPlays}</h1>
      <div className="player-grid">
        {players.map((p) => (
          <div key={p.id} className="player-tile">
            <button
              className={`player-button ${p.admin ? 'admin' : ''}`}
              onClick={() => (isEditing ? props.onChangePicture(p) : props.onSelect(p))}
            >
              <PlayerAvatar player={p} version={photoVersion} />
              <span className="player-name">{p.name}</span>
              {p.admin && <span className="admin-badge" title={t.admin}>🔑</span>}
            </button>
            {isEditing && (
              <>
                <button
                  className="photo-badge"
                  aria-label={t.changePicture}
                  title={t.changePicture}
                  onClick={() => props.onChangePicture(p)}
                >
                  📷
                </button>
                {p.id !== admin?.id && (
                  <button
                    className="delete-badge"
                    aria-label={t.deletePlayer}
                    title={t.deletePlayer}
                    onClick={() => confirmUpper(t.confirmDelete(p.name)) && void props.onDelete(p)}
                  >
                    ✕
                  </button>
                )}
              </>
            )}
          </div>
        ))}
        {children.length < maxPlayers && !isEditing && (
          <div className="player-tile">
            <button className="player-button add" onClick={() => setAdding(true)}>
              <span className="avatar avatar-emoji add-icon">＋</span>
              <span className="player-name">{t.addPlayer}</span>
            </button>
          </div>
        )}
      </div>
      {admin && (
        <button className="btn link" onClick={() => setEditing(!editing)}>
          {isEditing ? t.done : t.edit}
        </button>
      )}
    </section>
  )
}
