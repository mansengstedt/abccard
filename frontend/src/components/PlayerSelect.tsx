import { useState } from 'react'
import type { Texts } from '../i18n'
import type { Player } from '../types'
import { AddPlayerForm } from './AddPlayerForm'
import { PlayerAvatar } from './PlayerAvatar'

interface Props {
  t: Texts
  players: Player[]
  maxPlayers: number
  onSelect: (player: Player) => void
  onCreate: (name: string, avatar: string, photo: File | null) => Promise<void>
  onDelete: (player: Player) => Promise<void>
}

export function PlayerSelect({ t, players, maxPlayers, onSelect, onCreate, onDelete }: Props) {
  const [adding, setAdding] = useState(players.length === 0)
  const [editing, setEditing] = useState(false)

  if (adding) {
    return (
      <AddPlayerForm
        t={t}
        onCancel={() => setAdding(false)}
        onSave={async (name, avatar, photo) => {
          await onCreate(name, avatar, photo)
          setAdding(false)
        }}
      />
    )
  }

  return (
    <section className="player-select">
      <h1>{t.whoPlays}</h1>
      <div className="player-grid">
        {players.map((p) => (
          <div key={p.id} className="player-tile">
            <button className="player-button" onClick={() => !editing && onSelect(p)} disabled={editing}>
              <PlayerAvatar player={p} />
              <span className="player-name">{p.name}</span>
            </button>
            {editing && (
              <button
                className="delete-badge"
                aria-label="delete"
                onClick={() => window.confirm(t.confirmDelete(p.name)) && onDelete(p)}
              >
                ✕
              </button>
            )}
          </div>
        ))}
        {players.length < maxPlayers && !editing && (
          <div className="player-tile">
            <button className="player-button add" onClick={() => setAdding(true)}>
              <span className="avatar avatar-emoji add-icon">＋</span>
              <span className="player-name">{t.addPlayer}</span>
            </button>
          </div>
        )}
      </div>
      {players.length > 0 && (
        <button className="btn link" onClick={() => setEditing(!editing)}>
          {editing ? t.done : t.edit}
        </button>
      )}
    </section>
  )
}
