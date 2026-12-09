import { useEffect, useRef, useState } from 'react'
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

/** Så länge kan administratören ångra en borttagning innan den skickas till servern. */
const UNDO_MS = 8000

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
  /** Spelare som tagits bort i gränssnittet men ännu inte på servern (kan ångras). */
  const [pendingDelete, setPendingDelete] = useState<Player | null>(null)
  const pendingRef = useRef<{ player: Player; index: number; timer: number } | null>(null)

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

  /** Tar bort spelaren på servern nu. Misslyckas det läggs spelaren tillbaka i listan. */
  const commitDelete = async () => {
    const pending = pendingRef.current
    if (!pending) return
    window.clearTimeout(pending.timer)
    pendingRef.current = null
    setPendingDelete(null)
    try {
      await api.deletePlayer(pending.player.id)
    } catch {
      setPlayers((list) => restore(list, pending.player, pending.index))
      alertUpper(t.error)
    }
  }

  /** Döljer spelaren direkt och tar bort den på servern efter UNDO_MS, om administratören inte ångrar. */
  const deleteWithUndo = (p: Player) => {
    void commitDelete() // en tidigare borttagning som väntar genomförs först
    const index = players?.findIndex((x) => x.id === p.id) ?? -1
    setPlayers((list) => list?.filter((x) => x.id !== p.id) ?? null)
    pendingRef.current = { player: p, index, timer: window.setTimeout(() => void commitDelete(), UNDO_MS) }
    setPendingDelete(p)
  }

  const undoDelete = () => {
    const pending = pendingRef.current
    if (!pending) return
    window.clearTimeout(pending.timer)
    pendingRef.current = null
    setPendingDelete(null)
    setPlayers((list) => restore(list, pending.player, pending.index))
  }

  const select = (p: Player) => {
    if (p.admin && admin?.id !== p.id) {
      setLoginFor(p) // administratören måste logga in för att spela
    } else {
      setCurrent(p)
    }
  }

  const logout = async () => {
    await commitDelete() // en väntande borttagning måste göras medan administratören fortfarande är inloggad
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
            // Efter inloggning: stanna på startsidan, där administratörens val (kort, ta bort spelare,
            // byt lösenord, logga ut) visas. Administratören spelar genom att trycka på 🔑-knappen igen.
            setCurrent(null)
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
        {/* Administratören som liten knapp till höger om ABC, inte som en stor ruta bland barnen. */}
        {players
          .filter((p) => p.admin)
          .map((a) => (
            <button
              key={a.id}
              className="btn small admin-player-btn"
              aria-label={`${t.admin}: ${a.name}`}
              title={`${t.admin}: ${a.name}`}
              onClick={() => select(a)}
            >
              🔑 {a.name}
            </button>
          ))}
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
        onDelete={deleteWithUndo}
        onChangePicture={setPictureFor}
        onChangePassword={() => setChangingPassword(true)}
        onOpenCards={() => setShowCards(true)}
        onLogout={() => void logout()}
      />
      {dialogs}
      {pendingDelete && (
        <div className="undo-toast" role="status">
          <span>{t.playerDeleted(pendingDelete.name)}</span>
          <button className="btn small primary" onClick={undoDelete}>
            ↩️ {t.undo}
          </button>
        </div>
      )}
    </div>
  )
}

/** Lägger tillbaka en spelare på sin tidigare plats i listan. */
function restore(list: Player[] | null, player: Player, index: number): Player[] {
  const rest = (list ?? []).filter((x) => x.id !== player.id)
  const at = index < 0 || index > rest.length ? rest.length : index
  return [...rest.slice(0, at), player, ...rest.slice(at)]
}
