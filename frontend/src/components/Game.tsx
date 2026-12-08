import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError } from '../api'
import { pick, texts } from '../i18n'
import { speak, stopSpeaking } from '../speech'
import type { Card, Category, HintOption, Player, PlayerUpdate, Reward } from '../types'
import { HintPanel } from './HintPanel'
import { PlayerAvatar } from './PlayerAvatar'
import { RewardOverlay } from './RewardOverlay'
import { RewardShelf } from './RewardShelf'
import { SettingsPanel } from './SettingsPanel'
import { WordCard } from './WordCard'

const AUTO_NEXT_MS = 2600
const SHAKE_MS = 600

interface Props {
  player: Player
  categories: Category[]
  photoVersion: number
  onUpdatePlayer: (update: PlayerUpdate) => Promise<void>
  onSetProgress: (correctSinceReward: number) => void
  onChangePicture: () => void
  /** Finns bara när en inloggad administratör spelar. */
  onLogout?: () => void
  onExit: () => void
}

export function Game({ player, categories, photoVersion, onUpdatePlayer, onSetProgress, onChangePicture, onLogout, onExit }: Props) {
  const t = texts[player.language]
  const [card, setCard] = useState<Card | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [flipped, setFlipped] = useState(false)
  const [solved, setSolved] = useState(false)
  const [shake, setShake] = useState(false)
  const [hints, setHints] = useState<HintOption[] | null>(null)
  const [wrongIds, setWrongIds] = useState<Set<number>>(new Set())
  const [busy, setBusy] = useState(false)
  const [reward, setReward] = useState<Reward | null>(null)
  const [rewards, setRewards] = useState<Reward[]>([])
  const [showSettings, setShowSettings] = useState(false)

  const timer = useRef<number | undefined>(undefined)
  const cardRef = useRef<Card | null>(null)
  cardRef.current = card

  const clearTimer = () => {
    if (timer.current !== undefined) window.clearTimeout(timer.current)
    timer.current = undefined
  }

  const say = useCallback(
    (text: string) => speak(text, player.language, player.soundEnabled),
    [player.language, player.soundEnabled],
  )

  // Sträng som beroende, så att ett nytt kort bara hämtas när urvalet faktiskt ändras.
  const categoryKey = player.categories.join(',')

  const loadNext = useCallback(async () => {
    clearTimer()
    stopSpeaking()
    setBusy(true)
    try {
      const selected = categoryKey ? categoryKey.split(',') : []
      const next = await api.nextCard(player.language, player.level, cardRef.current?.id, selected)
      setCard(next)
      setError(null)
    } catch (e) {
      setCard(null)
      setError(e instanceof ApiError && e.status === 404 ? t.noCards : t.error)
    } finally {
      setFlipped(false)
      setSolved(false)
      setHints(null)
      setWrongIds(new Set())
      setBusy(false)
    }
  }, [player.language, player.level, categoryKey, t])

  // Nytt kort när språk eller nivå ändras (och vid start).
  useEffect(() => {
    void loadNext()
    return clearTimer
  }, [loadNext])

  useEffect(() => {
    api.rewards(player.id, player.language).then(setRewards).catch(() => setRewards([]))
  }, [player.id, player.language])

  const showHint = async () => {
    if (!card || hints) return
    try {
      setHints(await api.hint(card.id, player.language))
    } catch {
      setError(t.error)
    }
  }

  const answer = async (option: HintOption) => {
    if (!card || busy || solved) return
    setBusy(true)
    try {
      const result = await api.answer({
        playerId: player.id,
        cardId: card.id,
        language: player.language,
        selectedCardId: option.cardId,
      })
      onSetProgress(result.correctSinceReward)
      if (result.correct) {
        setSolved(true)
        setFlipped(true)
        if (result.reward) {
          const earned = result.reward
          setRewards((r) => [...r, earned])
          say(`${pick(t.correctPhrases)} ${t.rewardPhrase(earned.name)}`)
          timer.current = window.setTimeout(() => setReward(earned), 1200)
        } else {
          say(pick(t.correctPhrases))
          timer.current = window.setTimeout(() => void loadNext(), AUTO_NEXT_MS)
        }
      } else {
        setWrongIds((s) => new Set(s).add(option.cardId))
        setShake(true)
        window.setTimeout(() => setShake(false), SHAKE_MS)
        say(pick(t.wrongPhrases))
      }
    } catch {
      setError(t.error)
    } finally {
      setBusy(false)
    }
  }

  const closeReward = () => {
    setReward(null)
    void loadNext()
  }

  return (
    <div className="game">
      <header className="topbar">
        <button className="player-chip" onClick={onExit} title={t.changePlayer}>
          <PlayerAvatar player={player} size={44} version={photoVersion} />
          <span>{player.name}</span>
        </button>
        <span className="level-badge">
          {t.level} {player.level}
          {player.categories.length > 0 &&
            ` · ${categories
              .filter((c) => player.categories.includes(c.code))
              .map((c) => c.name)
              .join(', ')}`}
        </span>
        <div className="topbar-actions">
          <button
            className="icon-btn"
            aria-label={t.sound}
            onClick={() => void onUpdatePlayer({ soundEnabled: !player.soundEnabled })}
          >
            {player.soundEnabled ? '🔊' : '🔇'}
          </button>
          <button className="icon-btn" aria-label={t.settings} onClick={() => setShowSettings(true)}>
            ⚙️
          </button>
          {onLogout && (
            <button className="icon-btn" aria-label={t.logout} title={t.logout} onClick={onLogout}>
              🚪
            </button>
          )}
        </div>
      </header>

      <main className="play-area">
        <button className="btn next-btn" onClick={() => void loadNext()} disabled={busy && !card}>
          {t.nextCard} <span aria-hidden>➡️</span>
        </button>

        {card ? (
          <WordCard card={card} flipped={flipped} shake={shake} celebrate={solved} />
        ) : (
          <div className="card-placeholder">{error ?? t.loading}</div>
        )}

        {card && (
          <div className="card-actions">
            <button
              className="round-btn"
              aria-label={flipped ? t.showFront : t.showBack}
              title={flipped ? t.showFront : t.showBack}
              disabled={solved}
              onClick={() => setFlipped(!flipped)}
            >
              {flipped ? '🔤' : '🔄'}
            </button>
            <button
              className="round-btn"
              aria-label={t.hint}
              title={t.hint}
              disabled={!!hints || solved}
              onClick={() => void showHint()}
            >
              💡
            </button>
          </div>
        )}

        {card && hints && (
          <HintPanel
            title={t.whichPicture}
            options={hints}
            wrongIds={wrongIds}
            correctId={solved ? card.id : null}
            disabled={busy || solved}
            onPick={(o) => void answer(o)}
          />
        )}
      </main>

      <RewardShelf
        title={t.myThings}
        rewards={rewards}
        progress={player.correctSinceReward}
        goal={player.rewardEvery}
      />

      {reward && <RewardOverlay reward={reward} title={t.rewardTitle} buttonText={t.keep} onClose={closeReward} />}
      {showSettings && (
        <SettingsPanel
          t={t}
          player={player}
          categories={categories}
          onChange={(u) => void onUpdatePlayer(u)}
          onChangePicture={() => {
            setShowSettings(false)
            onChangePicture()
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}
