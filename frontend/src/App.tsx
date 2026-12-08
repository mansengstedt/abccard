import { useEffect, useState } from 'react'
import { api } from './api'
import { AdminCards } from './components/AdminCards'
import { ChangePasswordDialog } from './components/ChangePasswordDialog'
import { Game } from './components/Game'
import { LoginDialog } from './components/LoginDialog'
import { PlayerSelect } from './components/PlayerSelect'
import { ProfilePictureDialog } from './components/ProfilePictureDialog'
import { texts } from './i18n'
import type { Category, Language, Player, PlayerUpdate } from './types'
import { alertUpper } from './ui'

const browserLanguage: Language = navigator.language?.toLowerCase().startsWith('sv') ? 'sv' : 'en'

export default function App() {
  const [players, setPlayers] = useState<Player[] | null>(null)
  const [maxPlayers, setMaxPlayers] = useState(5)
  const [admin, setAdmin] = useState<Player | null>(null)
  const [current, setCurrent] = useState<Player | null>(null)
  const [loginFor, setLoginFor] = useState<Player | null>(null)
  const [pictureFor, setPictureFor] = useState<Player | null>(null)
  const [changingPassword, setChangingPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [photoVersion, setPhotoVersion] = useState(() => Date.now())
  const [categories, setCategories] = useState<Category[]>([])
  const [showCards, setShowCards] = useState(false)

  const language = current?.language ?? admin?.language ?? browserLanguage
  const t = texts[language]

  useEffect(() => {
    api.categories(language).then(setCategories).catch(() => setCategories([]))
  }, [language])

  useEffect(() => {
    // /auth/me först: den sätter CSRF-cookien som behövs för alla ändrande anrop.
    api
      .me()
      .then(async (me) => {
        setAdmin(me)
        const [p, s] = await Promise.all([api.players(), api.settings()])
        setPlayers(p)
        setMaxPlayers(s.maxPlayers)
      })
      .catch(() => setError(t.error))
  }, [])

  const replacePlayer = (p: Player) => {
    setPlayers((list) => list?.map((x) => (x.id === p.id ? p : x)) ?? [p])
    setCurrent((c) => (c?.id === p.id ? p : c))
    setAdmin((a) => (a?.id === p.id ? p : a))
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

  const select = (p: Player) => {
    if (p.admin && admin?.id !== p.id) {
      setLoginFor(p) // administratören måste logga in för att spela
    } else {
      setCurrent(p)
    }
  }

  const logout = async () => {
    try {
      await api.logout()
    } finally {
      setAdmin(null)
      setShowCards(false)
      if (current?.admin) setCurrent(null)
      await api.me().catch(() => null) // ny CSRF-cookie efter utloggning
    }
  }

  const pictureChanged = (p: Player) => {
    replacePlayer(p)
    setPhotoVersion(Date.now())
  }

  if (error && !players) return <div className="center muted">{error}</div>
  if (!players) return <div className="center muted">{t.loading}</div>

  const dialogs = (
    <>
      {loginFor && (
        <LoginDialog
          t={t}
          player={loginFor}
          photoVersion={photoVersion}
          onCancel={() => setLoginFor(null)}
          onLoggedIn={(a) => {
            setAdmin(a)
            setLoginFor(null)
            replacePlayer(a)
            setCurrent(a)
          }}
        />
      )}
      {pictureFor && (
        <ProfilePictureDialog
          t={t}
          player={pictureFor}
          photoVersion={photoVersion}
          onChanged={pictureChanged}
          onClose={() => setPictureFor(null)}
        />
      )}
      {changingPassword && <ChangePasswordDialog t={t} onClose={() => setChangingPassword(false)} />}
    </>
  )

  if (current) {
    return (
      <>
        <Game
          key={current.id}
          player={current}
          categories={categories}
          photoVersion={photoVersion}
          onUpdatePlayer={updatePlayer}
          onSetProgress={(n) => setCurrent((c) => (c ? { ...c, correctSinceReward: n } : c))}
          onChangePicture={() => setPictureFor(current)}
          onLogout={current.admin ? () => void logout() : undefined}
          onExit={() => {
            setPlayers((list) => list?.map((x) => (x.id === current.id ? current : x)) ?? null)
            setCurrent(null)
          }}
        />
        {dialogs}
      </>
    )
  }

  if (showCards && admin) {
    return <AdminCards t={t} language={language} categories={categories} onBack={() => setShowCards(false)} />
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
        admin={admin}
        photoVersion={photoVersion}
        onSelect={select}
        onCreate={async (name, avatar, photo) => {
          const p = await api.createPlayer(name, avatar, photo)
          setPlayers((list) => [...(list ?? []), p])
          setPhotoVersion(Date.now())
        }}
        onDelete={async (p) => {
          try {
            await api.deletePlayer(p.id)
            setPlayers((list) => list?.filter((x) => x.id !== p.id) ?? null)
          } catch {
            alertUpper(t.error)
          }
        }}
        onChangePicture={setPictureFor}
        onChangePassword={() => setChangingPassword(true)}
        onOpenCards={() => setShowCards(true)}
        onLogout={() => void logout()}
      />
      {dialogs}
    </div>
  )
}
