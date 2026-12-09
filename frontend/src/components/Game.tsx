import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { api, ApiError } from '../api'
import { pick, texts } from '../i18n'
import { speak, stopSpeaking, vibrate } from '../speech'
import type { Card, CardMode, Category, HintOption, Player, PlayerUpdate, Reward } from '../types'
import { AbcIcon } from './AbcIcon'
import { CategoryIcons } from './CategoryIcons'
import { LevelStairs } from './LevelStairs'
import { HintPanel } from './HintPanel'
import { PlayerAvatar } from './PlayerAvatar'
import { RewardOverlay } from './RewardOverlay'
import { RewardShelf } from './RewardShelf'
import { SettingsPanel } from './SettingsPanel'
import { WordCard } from './WordCard'

const AUTO_NEXT_MS = 2600
/** Så många kort bakåt man kan gå. */
const HISTORY_MAX = 50
const SHAKE_MS = 600
/** Uppspelning: standardtider (sekunder) om spelaren saknar egna; ställs in per spelare under ⚙️. */
const DEFAULT_PLAY_FRONT_S = 3
const DEFAULT_PLAY_BACK_S = 2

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
  const [typed, setTyped] = useState('')
  /** Uppspelning (▶): korten visas och vänds automatiskt, utan svar, stjärnor eller presenter. */
  const [playing, setPlaying] = useState(false)
  /** Uppspelningens fas: framsidan visas (front) eller det vända kortet (back). Styr nedräkningslisten. */
  const [phase, setPhase] = useState<'front' | 'back'>('front')
  /** Räknas upp för varje nytt kort, så att "dela ut"-animationen spelas även om samma kort kommer igen. */
  const [dealCount, setDealCount] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const mode: CardMode = player.cardMode ?? 'TEXT'
  const order = player.cardOrder ?? 'RANDOM'
  const playFrontMs = (player.playFrontSeconds ?? DEFAULT_PLAY_FRONT_S) * 1000
  const playBackMs = (player.playBackSeconds ?? DEFAULT_PLAY_BACK_S) * 1000

  const timer = useRef<number | undefined>(undefined)
  const cardRef = useRef<Card | null>(null)
  cardRef.current = card

  /**
   * Historik över visade kort så att man kan gå tillbaka (⬅️) och fram igen (➡️).
   * solvedIds: kort som redan besvarats rätt; ett nytt rätt svar på dem ger varken stjärna eller present.
   */
  const historyRef = useRef<Card[]>([])
  const posRef = useRef(-1)
  const solvedIds = useRef<Set<number>>(new Set())
  /** Antal gånger varje kort slumpats fram i sessionen; nollställs när urvalet ändras eller man byter användare. */
  const shownCounts = useRef<Record<number, number>>({})
  const [canGoBack, setCanGoBack] = useState(false)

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

  const resetCardState = () => {
    setFlipped(false)
    setSolved(false)
    setHints(null)
    setWrongIds(new Set())
    setTyped('')
  }

  /** Visar kortet på plats pos i historiken. */
  const showFromHistory = (pos: number) => {
    clearTimer()
    stopSpeaking()
    posRef.current = pos
    setCard(historyRef.current[pos])
    setDealCount((n) => n + 1)
    setError(null)
    setCanGoBack(pos > 0)
    resetCardState()
  }

  /** Nästa kort: framåt i historiken om man har gått tillbaka, annars ett nytt kort (slumpat eller i bokstavsordning). */
  const loadNext = useCallback(async () => {
    if (posRef.current < historyRef.current.length - 1) {
      showFromHistory(posRef.current + 1)
      return
    }
    clearTimer()
    stopSpeaking()
    setBusy(true)
    try {
      const selected = categoryKey ? categoryKey.split(',') : []
      const next = await api.nextCard(player.language, player.level, cardRef.current?.id, selected, shownCounts.current, order)
      shownCounts.current[next.id] = (shownCounts.current[next.id] ?? 0) + 1
      const history = [...historyRef.current, next].slice(-HISTORY_MAX)
      historyRef.current = history
      posRef.current = history.length - 1
      setCanGoBack(history.length > 1)
      setCard(next)
      setDealCount((n) => n + 1)
      setError(null)
    } catch (e) {
      setCard(null)
      setError(e instanceof ApiError && e.status === 404 ? t.noCards : t.error)
    } finally {
      resetCardState()
      setBusy(false)
    }
  }, [player.language, player.level, categoryKey, order, t])

  const goBack = () => {
    setPlaying(false)
    if (posRef.current > 0) showFromHistory(posRef.current - 1)
  }

  // Uppspelning: visa kortet (i valt läge) i playFrontMs, vänd och säg ordet, visa baksidan i playBackMs
  // och gå sedan vidare till nästa kort bland spelarens valda kategorier. Startar om för varje nytt kort.
  useEffect(() => {
    if (!playing || !card) return
    setFlipped(false)
    setHints(null)
    setPhase('front')
    const flip = window.setTimeout(() => {
      setPhase('back')
      setFlipped(true)
      say(card.word.toLowerCase())
    }, playFrontMs)
    const next = window.setTimeout(() => void loadNext(), playFrontMs + playBackMs)
    return () => {
      window.clearTimeout(flip)
      window.clearTimeout(next)
    }
  }, [playing, card, mode, loadNext, say, playFrontMs, playBackMs])

  // Inga kort att visa (t.ex. tomt urval): stoppa uppspelningen.
  useEffect(() => {
    if (error && !card) setPlaying(false)
  }, [error, card])

  const startPlaying = () => {
    clearTimer()
    stopSpeaking()
    setPlaying(true)
  }

  const stopPlaying = () => {
    setPlaying(false)
    stopSpeaking()
  }

  // Byte av kortläge: samma kort, men börja om med framsidan och utan ledtråd.
  useEffect(() => {
    clearTimer()
    setFlipped(false)
    setSolved(false)
    setHints(null)
    setWrongIds(new Set())
    setTyped('')
  }, [mode])

  // Nytt kort när språk, nivå, kategorier eller ordning ändras (och vid start). Historiken gäller det gamla urvalet.
  useEffect(() => {
    historyRef.current = []
    posRef.current = -1
    solvedIds.current = new Set()
    shownCounts.current = {}
    setCanGoBack(false)
    void loadNext()
    return clearTimer
  }, [loadNext])

  useEffect(() => {
    api.rewards(player.id, player.language).then(setRewards).catch(() => setRewards([]))
  }, [player.id, player.language])

  const showHint = async () => {
    if (!card || hints) return
    // Har man vänt kortet vänds det tillbaka, så att det som ska gissas syns igen
    // (ordet i TEXT-läge, symbolen i SYMBOL-läge) medan ledtråden visas.
    setFlipped(false)
    try {
      setHints(await api.hint(card.id, player.language, mode))
    } catch {
      setError(t.error)
    }
  }

  /** Skickar ett svar: en vald ledtråd eller ett inskrivet ord. */
  const answer = async (choice: { option?: HintOption; typedText?: string }) => {
    if (!card || busy || solved) return
    setBusy(true)
    try {
      const result = await api.answer({
        playerId: player.id,
        cardId: card.id,
        language: player.language,
        selectedCardId: choice.option?.cardId,
        typedText: choice.typedText,
        // Redan besvarat rätt (man har gått tillbaka): räknas inte mot stjärnor och presenter.
        repeat: solvedIds.current.has(card.id),
      })
      setError(null)
      onSetProgress(result.correctSinceReward)
      if (result.correct) {
        solvedIds.current.add(card.id)
        setSolved(true)
        setFlipped(true)
        if (result.reward) {
          const earned = result.reward
          setRewards((r) => [...r, earned])
          say(`${pick(t.correctPhrases)} ${card.word.toLowerCase()}! ${t.rewardPhrase(earned.name)}`)
          timer.current = window.setTimeout(() => setReward(earned), 1200)
        } else {
          say(`${pick(t.correctPhrases)} ${card.word.toLowerCase()}!`)
          timer.current = window.setTimeout(() => void loadNext(), AUTO_NEXT_MS)
        }
      } else {
        const wrong = choice.option
        if (wrong) setWrongIds((s) => new Set(s).add(wrong.cardId))
        setShake(true)
        window.setTimeout(() => setShake(false), SHAKE_MS)
        say(pick(t.wrongPhrases))
        vibrate()
      }
    } catch {
      setError(t.error)
    } finally {
      setBusy(false)
    }
  }

  const submitTyped = (e: FormEvent) => {
    e.preventDefault()
    if (typed.trim()) void answer({ typedText: typed.trim() })
  }

  /** Visa alltid versaler, oavsett shift/caps lock, utan att markören hoppar. */
  const onTyped = (input: HTMLInputElement) => {
    const { selectionStart, selectionEnd } = input
    setTyped(input.value.toLocaleUpperCase(player.language === 'sv' ? 'sv-SE' : 'en-GB'))
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(selectionStart, selectionEnd))
  }

  // På små skärmar: scrolla fram ledtråden när den visas.
  useEffect(() => {
    if (hints) document.querySelector('.hint-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [hints])

  const resetRewards = async () => {
    try {
      const updated = await api.resetRewards(player.id)
      setRewards([])
      onSetProgress(updated.correctSinceReward)
    } catch {
      setError(t.error)
    }
  }

  const closeReward = () => {
    setReward(null)
    void loadNext()
  }

  return (
    <div className={`game mode-${mode.toLowerCase()} ${hints ? 'has-hints' : ''}`}>
      <header className="topbar">
        <button className="player-chip" onClick={onExit} title={t.changePlayer}>
          <PlayerAvatar player={player} size={44} version={photoVersion} />
          <span>{player.name}</span>
        </button>
        <span className="level-badge">
          <LevelStairs level={player.level} t={t} />
          <CategoryIcons selected={player.categories} categories={categories} />
        </span>
        <div className="topbar-actions">
          <button
            className="icon-btn"
            aria-label={t.sound}
            onClick={() => void onUpdatePlayer({ soundEnabled: !player.soundEnabled })}
          >
            {player.soundEnabled ? '🔊' : '🔇'}
          </button>
          <button className="icon-btn" aria-label={t.settings} onClick={() => {
              setPlaying(false)
              setShowSettings(true)
            }}>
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
        <div className="above-card">
          <button
            className="btn next-btn icon-only"
            title={t.previousCard}
            aria-label={t.previousCard}
            onClick={goBack}
            disabled={!canGoBack || busy}
          >
            <span aria-hidden>⬅️</span>
          </button>
          <div className="segmented mode-switch" role="group" aria-label={t.cardMode}>
            <button
              className={mode === 'TEXT' ? 'active' : ''}
              title={`${t.modeText}: ${t.modeTextHelp}`}
              aria-label={t.modeText}
              aria-pressed={mode === 'TEXT'}
              onClick={() => void onUpdatePlayer({ cardMode: 'TEXT' })}
            >
              <AbcIcon />
            </button>
            <button
              className={mode === 'SYMBOL' ? 'active' : ''}
              title={`${t.modeSymbol}: ${t.modeSymbolHelp}`}
              aria-label={t.modeSymbol}
              aria-pressed={mode === 'SYMBOL'}
              onClick={() => void onUpdatePlayer({ cardMode: 'SYMBOL' })}
            >
              <span aria-hidden>🖼️</span>
            </button>
          </div>
          <button
            className="btn next-btn icon-only"
            title={t.nextCard}
            aria-label={t.nextCard}
            onClick={() => void loadNext()}
            disabled={busy && !card}
          >
            <span aria-hidden>➡️</span>
          </button>
        </div>

        {/* Rutan fyller utrymmet mellan knapparna; kortet anpassar sig till rutans bredd och höjd. */}
        <div className={`card-slot ${playing ? 'playing' : ''}`}>
          {card ? (
            /*
             * Kortet ligger alltid på en kortlek. Varje nytt kort "delas ut" från leken. Under uppspelning (▶)
             * räknar en list under kortet ner tills kortet vänds (blå) och tills nästa kort (gul).
             */
            <div className="play-stack">
              <div className="deck" aria-hidden>
                <span />
                <span />
                <span />
              </div>
              <div key={dealCount} className="deal">
                <WordCard card={card} mode={mode} flipped={flipped} shake={shake} celebrate={solved} />
              </div>
              {playing && (
                <div className="play-timer" aria-hidden>
                  <span
                    key={`${dealCount}-${phase}`}
                    className={`play-timer-bar ${phase}`}
                    style={{ animationDuration: `${phase === 'front' ? playFrontMs : playBackMs}ms` }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="card-placeholder">{error ?? t.loading}</div>
          )}
        </div>

        {card && (
          <div className="card-actions">
            <button
              className="round-btn"
              aria-label={flipped ? t.showFront : t.showBack}
              title={flipped ? t.showFront : t.showBack}
              disabled={solved}
              onClick={() => {
                setPlaying(false)
                // Som vid uppspelning: säg ordet när kortet vänds till baksidan (om ljudet är på).
                if (!flipped && card) say(card.word.toLowerCase())
                else stopSpeaking()
                setFlipped(!flipped)
              }}
            >
              🔄
            </button>
            <button
              className="round-btn"
              aria-label={t.hint}
              title={t.hint}
              disabled={!!hints || solved}
              onClick={() => {
                setPlaying(false)
                void showHint()
              }}
            >
              💡
            </button>
            {/* En knapp som växlar mellan ▶ (spela upp) och ■ (stoppa), som i en filmspelare (textvariant, inte emoji). */}
            <button
              className={`round-btn play-btn ${playing ? 'playing' : ''}`}
              aria-label={playing ? t.stop : t.play}
              title={playing ? t.stop : t.play}
              aria-pressed={playing}
              onClick={playing ? stopPlaying : startPlaying}
            >
              <span aria-hidden>{playing ? '\u25A0\uFE0E' : '\u25B6\uFE0E'}</span>
            </button>
          </div>
        )}

        {card && mode === 'SYMBOL' && (
          <form className="answer-form" onSubmit={submitTyped}>
            <input
              ref={inputRef}
              className="answer-input"
              value={typed}
              placeholder={t.typeWord}
              aria-label={t.typeWord}
              maxLength={30}
              autoCapitalize="characters"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              disabled={solved}
              onFocus={() => setPlaying(false)}
              onChange={(e) => onTyped(e.target)}
            />
            <button type="submit" className="btn primary" disabled={!typed.trim() || busy || solved}>
              ✔️ {t.answer}
            </button>
          </form>
        )}

        {card && error && (
          <p className="error game-error" role="alert" onClick={() => setError(null)}>
            ⚠️ {error}
          </p>
        )}

        {card && hints && (
          <HintPanel
            title={mode === 'SYMBOL' ? t.whichWord : t.whichPicture}
            options={hints}
            wrongIds={wrongIds}
            correctId={solved ? card.id : null}
            disabled={busy || solved}
            onPick={(o) => void answer({ option: o })}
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
          rewardCount={rewards.length}
          onResetRewards={() => void resetRewards()}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}
