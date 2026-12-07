import { useEffect, useState } from 'react'
import { api } from './api'
import { Game } from './components/Game'
import { PlayerSelect } from './components/PlayerSelect'
import { texts } from './i18n'
import type { Language, Player, PlayerUpdate } from './types'

const browserLanguage: Language = navigator.language?.toLowerCase().startsWith('sv') ? 'sv' : 'en'

export default function App() {
  const [players, setPlayers] = useState<Player[] | null>(null)
  const [maxPlayers, setMaxPlayers] = useState(5)
  const [current, setCurrent] = useState<Player | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [photoVersion, setPhotoVersion] = useState(() => Date.now())

  const t = texts[current?.language ?? browserLanguage]

  useEffect(() => {
    Promise.all([api.players(), api.settings()])
      .then(([p, s]) => {
        setPlayers(p)
        setMaxPlayers(s.maxPlayers)
      })
      .catch(() => setError(t.error))
  }, [])

  const replacePlayer = (p: Player) => {
    setPlayers((list) => list?.map((x) => (x.id === p.id ? p : x)) ?? [p])
    setCurrent((c) => (c?.id === p.id ? p : c))
  }

  const updatePlayer = async (update: PlayerUpdate) => {
    if (!current) return
    setCurrent({ ...current, ...update }) // optimistiskt
    try {
      replacePlayer(await api.updatePlayer(current.id, update))
    } catch {
      setError(t.error)
    }
  }

  if (error && !players) return <div className="center muted">{error}</div>
  if (!players) return <div className="center muted">{t.loading}</div>

  if (current) {
    return (
      <Game
        key={current.id}
        player={current}
        photoVersion={photoVersion}
        onUpdatePlayer={updatePlayer}
        onSetProgress={(n) => setCurrent((c) => (c ? { ...c, correctSinceReward: n } : c))}
        onExit={() => {
          setPlayers((list) => list?.map((x) => (x.id === current.id ? current : x)) ?? null)
          setCurrent(null)
        }}
      />
    )
  }

  return (
    <div className="start">
      <header className="brand">
        <span className="brand-letters">
          <span className="letter c0">A</span>
          <span className="letter c1">B</span>
          <span className="letter c2">C</span>
        </span>
      </header>
      <PlayerSelect
        t={t}
        players={players}
        maxPlayers={maxPlayers}
        onSelect={setCurrent}
        onCreate={async (name, avatar, photo) => {
          const p = await api.createPlayer(name, avatar, photo)
          setPlayers((list) => [...(list ?? []), p])
          setPhotoVersion(Date.now())
        }}
        onDelete={async (p) => {
          await api.deletePlayer(p.id)
          setPlayers((list) => list?.filter((x) => x.id !== p.id) ?? null)
        }}
      />
    </div>
  )
}
