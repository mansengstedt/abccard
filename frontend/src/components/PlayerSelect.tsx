import { useState } from 'react'
import type { Texts } from '../i18n'
import type { Player } from '../types'
import { AddPlayerForm } from './AddPlayerForm'
import { PlayerAvatar } from './PlayerAvatar'

interface Props {
  t: Texts
  players: Player[]
  maxPlayers: number
  /** Inloggad administratör, annars null. */
  admin: Player | null
  photoVersion: number
  onSelect: (player: Player) => void
  onCreate: (name: string, avatar: string, photo: File | null) => Promise<void>
  /** Borttagningen kan ångras en stund efteråt, därför ingen bekräftelsefråga. */
  onDelete: (player: Player) => void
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
          <button className="btn small" onClick={props.onOpenCards}>
            🃏 {t.cards}
          </button>
          <button
            className={`btn small ${isEditing ? 'primary' : ''}`}
            title={t.editPlayersHelp}
            aria-pressed={isEditing}
            onClick={() => setEditing(!editing)}
          >
            {isEditing ? `✓ ${t.done}` : `🗑️ ${t.editPlayers}`}
          </button>
          <button className="btn small" onClick={props.onChangePassword}>
            🔒 {t.changePassword}
          </button>
          <button className="btn small" onClick={props.onLogout}>
            🚪 {t.logout}
          </button>
        </div>
      )}

      {/* Liten knapp bredvid rubriken i stället för en stor ruta bland spelarna, så att barn inte trycker på den av misstag. */}
      <div className="who-plays-row">
        <h1>{t.whoPlays}</h1>
        {children.length < maxPlayers && !isEditing && (
          <button className="btn small add-player-btn" aria-label={t.addPlayer} title={t.addPlayer} onClick={() => setAdding(true)}>
            ＋ {t.addPlayer}
          </button>
        )}
      </div>
      {isEditing && <p className="delete-hint">{t.tapToDelete}</p>}
      <div className="player-grid">
        {children.map((p) => (
          <div key={p.id} className="player-tile">
            {/* I borttagningsläget tar ett tryck på spelaren bort den (kan ångras). Administratören visas inte här. */}
            <button
              className={`player-button ${p.admin ? 'admin' : ''} ${isEditing && p.id !== admin?.id ? 'deletable' : ''}`}
              aria-label={isEditing && p.id !== admin?.id ? `${t.deletePlayer} ${p.name}` : undefined}
              onClick={() =>
                isEditing ? (p.id !== admin?.id ? props.onDelete(p) : props.onChangePicture(p)) : props.onSelect(p)
              }
            >
              <PlayerAvatar player={p} version={photoVersion} />
              <span className="player-name">{p.name}</span>
              {p.admin && <span className="admin-badge" title={t.admin}>🔑</span>}
              {isEditing && p.id !== admin?.id && <span className="delete-label">✕ {t.deletePlayer}</span>}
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
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
