import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { api, ApiError } from '../api'
import { pick, texts } from '../i18n'
import { letterSound, speakAndWait, isSpeechRecognitionSupported, speechRecognitionProblem, listenOnce, ListenError, speak, stopSpeaking, vibrate, type Listening } from '../speech'
import type { Card, CardMode, Category, HintOption, InputMode, Player, PlayerUpdate, Reward } from '../types'
import { FEATURES } from '../features'
import { playCorrect, playReward, playTreasure, playWrong } from '../sfx'
import { AbcIcon } from './AbcIcon'
import { CategoryIcons } from './CategoryIcons'
import { SoundButton } from './SoundButton'
import { LevelStairs } from './LevelStairs'
import { HintPanel } from './HintPanel'
import { PlayerAvatar } from './PlayerAvatar'
import { RewardOverlay } from './RewardOverlay'
import { CHESTS_PER_BIG, PER_CHEST, RewardShelf, chestFilledAt } from './RewardShelf'
import { SettingsPanel } from './SettingsPanel'
import { WordCard } from './WordCard'

const AUTO_NEXT_MS = 2600
/** Så många kort bakåt man kan gå. */
const HISTORY_MAX = 50
const SHAKE_MS = 600
/** Så länge utan tryck innan appen påminner med rösten (högst två gånger per kort). */
const IDLE_MS = 12000
/** Efter så många fel svar på samma kort blir det lättare: ledtråd med bara två alternativ. */
const EASIER_AFTER_WRONG = 2
/** Var guiden (första gången) är visad, per spelare i den här webbläsaren. */
const guideKey = (playerId: number) => `abccard.guide.${playerId}`
const isTouchDevice = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0)
/** Svep: minsta sträcka i sidled (px) och högsta tid (ms) för att räknas som ett svep och inte ett tryck eller en scroll. */
const SWIPE_MIN_PX = 50
const SWIPE_MAX_MS = 800
/** Långt tryck på kortet (fingret stilla så länge) startar/stoppar uppspelningen. */
const LONG_PRESS_MS = 600
/** Rör sig fingret mer än så avbryts det långa trycket (det blir ett svep eller en scroll). */
const LONG_PRESS_MOVE_PX = 10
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
  /** Presenten som just visas fyllde en skattkista (liten eller stor), annars null. */
  const [rewardChest, setRewardChest] = useState<'small' | 'big' | null>(null)
  /** Presenten som just kom till presentvärlden (studsar in när presentrutan stängs). */
  const [arrivedId, setArrivedId] = useState<number | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [typed, setTyped] = useState('')
  /** Uppspelning (▶): korten visas och vänds automatiskt, utan svar, stjärnor eller presenter. */
  const [playing, setPlaying] = useState(false)
  /** Uppspelningens fas: framsidan visas (front) eller det vända kortet (back). Styr nedräkningslisten. */
  const [phase, setPhase] = useState<'front' | 'back'>('front')
  /** Räknas upp för varje nytt kort, så att "dela ut"-animationen spelas även om samma kort kommer igen. */
  const [dealCount, setDealCount] = useState(0)
  /** Hur långt kortet dras i sidled under ett svep (px), för att kortet ska följa fingret. */
  const [dragX, setDragX] = useState(0)
  /** Tal (🎤): lyssnar just nu, och vad taligenkänningen hörde senast ('' = inget hördes). */
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState<string | null>(null)
  /** Snäll återkoppling på ett talat svar, som också visas under "Jag hörde …". */
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null)
  const listenRef = useRef<Listening | null>(null)
  /**
   * Svarssätt (inställning per barn): CLICK = ledtrådsbilder/-ord och skrivfält, VOICE = bara rösten,
   * BOTH = båda. Stöder webbläsaren inte taligenkänning visas klicksvaren ändå, så att barnet aldrig blir utan svarssätt.
   */
  const voiceSupported = isSpeechRecognitionSupported()
  const showMic = player.inputMode !== 'CLICK'
  const showClickAnswers = player.inputMode !== 'VOICE' || !voiceSupported
  /** Hur långt kortet dras uppåt (negativt) eller nedåt under ett lodrätt svep (px). */
  const [dragY, setDragY] = useState(0)
  const swipeStart = useRef<{ x: number; y: number; t: number; horizontal: boolean | null } | null>(null)
  /** Långt tryck: timer, om det har utlösts (då ska klicket som följer inte vända kortet) och om ringen visas. */
  const longPressTimer = useRef<number | undefined>(undefined)
  const longPressFired = useRef(false)
  const [pressing, setPressing] = useState(false)
  /** Ett långt tryck pågår i kortets kategorihörn (uppe till vänster). */
  const [categoryPressing, setCategoryPressing] = useState(false)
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

  /**
   * Svarar barnet med rösten får det återkoppling med rösten (samma modalitet), även om ljudet är avstängt:
   * den som pratar med appen tittar inte nödvändigtvis på skärmen.
   */
  const sayToVoice = useCallback((text: string) => speak(text, player.language, true), [player.language])

  const say = useCallback(
    (text: string) => speak(text, player.language, player.soundEnabled),
    [player.language, player.soundEnabled],
  )

  /** Antal kort per kategori på vald nivå (siffrorna vid kategorisymbolerna och i kategorimenyn); hämtas om när språk eller nivå byts. */
  const [cardCounts, setCardCounts] = useState<Record<string, number> | null>(null)
  useEffect(() => {
    let current = true
    api.cardCounts(player.language, player.level)
      .then((counts) => current && setCardCounts(counts))
      .catch(() => current && setCardCounts(null))
    return () => {
      current = false
    }
  }, [player.language, player.level])

  // Sträng som beroende, så att ett nytt kort bara hämtas när urvalet faktiskt ändras.
  const categoryKey = player.categories.join(',')

  /** Fel svar på det här kortet; efter EASIER_AFTER_WRONG blir det lättare (se answer och showHint). */
  const wrongTries = useRef(0)

  const resetCardState = () => {
    wrongTries.current = 0
    setFlipped(false)
    setSolved(false)
    setHints(null)
    setWrongIds(new Set())
    setTyped('')
    setHeard(null)
    setVoiceFeedback(null)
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
      const next = await api.nextCard(player.language, player.level, cardRef.current?.id, selected, shownCounts.current, order, player.id)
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
  }, [player.language, player.level, player.id, categoryKey, order, t])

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

  /*
   * Svep på kortet (iPhone/iPad): åt vänster = nästa kort (som ➡️), åt höger = föregående kort (som ⬅️).
   * Kortet följer fingret i sidled; ett lodrätt drag släpps igenom så att sidan fortfarande kan scrollas.
   */
  const cancelLongPress = () => {
    window.clearTimeout(longPressTimer.current)
    longPressTimer.current = undefined
    setPressing(false)
    setCategoryPressing(false)
  }

  /** Visas kortets kategori i hörnet? Långt tryck i hörnet slår av/på (sparas på spelaren, gäller alla kort). */
  const showCardCategory = player.showCardCategory ?? true
  const toggleCardCategory = () => {
    // Klicket som följer efter det långa trycket ska inte vända kortet.
    longPressFired.current = true
    void onUpdatePlayer({ showCardCategory: !showCardCategory })
  }

  const onTouchStart = (e: React.TouchEvent) => {
    cancelLongPress()
    if (e.touches.length !== 1) return
    const touch = e.touches[0]
    swipeStart.current = { x: touch.clientX, y: touch.clientY, t: Date.now(), horizontal: null }
    longPressFired.current = false
    // Långt tryck i kategorihörnet (uppe till vänster) slår av/på kategorivisningen i stället för uppspelningen.
    const inCategoryCorner = !!(e.target as Element | null)?.closest?.('[data-category-zone]')
    setPressing(!inCategoryCorner)
    setCategoryPressing(inCategoryCorner)
    longPressTimer.current = window.setTimeout(() => {
      longPressTimer.current = undefined
      longPressFired.current = true
      setPressing(false)
      setCategoryPressing(false)
      vibrate(30)
      if (inCategoryCorner) toggleCardCategory()
      else togglePlaying()
    }, LONG_PRESS_MS)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    const start = swipeStart.current
    if (!start) return
    const dx = e.touches[0].clientX - start.x
    const dy = e.touches[0].clientY - start.y
    if (Math.abs(dx) > LONG_PRESS_MOVE_PX || Math.abs(dy) > LONG_PRESS_MOVE_PX) cancelLongPress()
    // Avgör riktningen en gång, efter några pixlars rörelse.
    if (start.horizontal === null && Math.abs(dx) + Math.abs(dy) > 10) start.horizontal = Math.abs(dx) > Math.abs(dy)
    if (start.horizontal) {
      const blocked = (dx > 0 && !canGoBack) || busy
      setDragX(blocked ? dx * 0.15 : dx * 0.6) // motstånd när det inte finns något åt det hållet
    } else if (start.horizontal === false) {
      // Uppåt = visa ledtråd, nedåt = dölj ledtråd. Motstånd när gesten inte gör något just nu.
      const allowed = dy < 0 ? canShowHint : hints != null
      setDragY(Math.max(-90, Math.min(90, allowed ? dy * 0.5 : dy * 0.12)))
    }
  }

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = swipeStart.current
    swipeStart.current = null
    setDragX(0)
    setDragY(0)
    cancelLongPress()
    if (!start || start.horizontal === null) return
    if (!start.horizontal) {
      const dy = e.changedTouches[0].clientY - start.y
      if (Math.abs(dy) < SWIPE_MIN_PX || Date.now() - start.t > SWIPE_MAX_MS) return
      if (dy < 0 && canShowHint) {
        setPlaying(false)
        void showHint()
      } else if (dy > 0 && hints) {
        hideHint()
      }
      return
    }
    const dx = e.changedTouches[0].clientX - start.x
    if (Math.abs(dx) < SWIPE_MIN_PX || Date.now() - start.t > SWIPE_MAX_MS) return
    if (dx < 0) {
      if (!busy) void loadNext()
    } else if (canGoBack && !busy) {
      goBack()
    }
  }

  /** Vänder kortet (🔄 eller ett tryck på kortet). Som vid uppspelning sägs ordet när baksidan visas. */
  const flipCard = () => {
    // Klicket som följer efter ett långt tryck ska inte också vända kortet.
    if (longPressFired.current) {
      longPressFired.current = false
      return
    }
    if (solved) return
    setPlaying(false)
    if (!flipped && card) say(card.word.toLowerCase())
    else stopSpeaking()
    setFlipped(!flipped)
  }

  /** 💡 och svep uppåt: ledtråd går att visa om den inte redan visas och kortet inte är besvarat. */
  const canShowHint = showClickAnswers && !!card && !hints && !solved

  /** Svep nedåt: dölj ledtrådarna igen (felaktiga val glöms, så alla alternativ går att välja nästa gång). */
  const hideHint = () => {
    setHints(null)
    setWrongIds(new Set())
  }

  /**
   * 🎤 Tryck och prata: lyssnar efter ett ord (inga start-/stoppord; lyssningen slutar när barnet tystnar)
   * och skickar alla tolkningar som svar. Ett nytt tryck medan appen lyssnar avbryter.
   * listenOnce anropas direkt i trycket, vilket iOS kräver för mikrofonen.
   */
  const listen = () => {
    if (listening) {
      listenRef.current?.cancel()
      return
    }
    if (!card || solved || busy) return
    // Utan stöd: förklara varför i stället för att inte göra något alls.
    const problem = speechRecognitionProblem()
    if (problem) {
      setError(problem === 'insecure' ? t.voiceNeedsHttps : problem === 'ios-browser' ? t.voiceUseSafari : t.voiceUnsupported)
      return
    }
    setPlaying(false)
    clearTimer()
    setHeard(null)
    setVoiceFeedback(null)
    setError(null)
    const session = listenOnce(player.language)
    listenRef.current = session
    setListening(true)
    session.result
      .then((alternatives) => {
        if (listenRef.current !== session) return // kortet byttes medan appen lyssnade
        if (alternatives.length === 0) {
          console.debug('Taligenkänning utan resultat:', session.events.join(' '))
          setHeard('')
          sayToVoice(t.heardNothing)
          return
        }
        setHeard(alternatives[0])
        void answer({ spokenAlternatives: alternatives })
      })
      .catch((e) => {
        if (listenRef.current !== session) return
        const reason = e instanceof ListenError ? e.reason : 'failed'
        console.debug('Taligenkänning misslyckades:', session.events.join(' '), e)
        setError(reason === 'denied' ? t.micDenied : reason === 'unsupported' ? t.voiceUnsupported : t.voiceFailed)
      })
      .finally(() => {
        if (listenRef.current === session) {
          listenRef.current = null
          setListening(false)
        }
      })
  }

  /** Varför tal inte fungerar här (null = det fungerar); visas i snabbmenyn "Svara med". */
  const voiceNote = voiceSupported
    ? null
    : speechRecognitionProblem() === 'insecure'
      ? t.voiceNeedsHttps
      : speechRecognitionProblem() === 'ios-browser'
        ? t.voiceUseSafari
        : t.voiceUnsupported

  /** Snabbmenyn under 🔊: byter svarssätt. Pågående lyssning avbryts så att inget gammalt svar dyker upp efteråt. */
  const changeInputMode = (inputMode: InputMode) => {
    if (listenRef.current) {
      listenRef.current.cancel()
      listenRef.current = null
      setListening(false)
    }
    void onUpdatePlayer({ inputMode })
  }

  // Byts kortet (eller lämnar man spelet) medan appen lyssnar avbryts lyssningen.
  useEffect(
    () => () => {
      listenRef.current?.cancel()
      listenRef.current = null
      setListening(false)
    },
    [card?.id],
  )

  // ---- Ljuda: bokstävernas ljud och hela ordet bokstav för bokstav ----
  const [litLetter, setLitLetter] = useState<number | null>(null)
  /** Räknas upp för varje ny ljudning; en pågående ljudning slutar när numret ändras (nytt kort, ny ljudning). */
  const soundRun = useRef(0)

  /** Tryck på en bokstav: bokstavens ljud ("sss"), inte dess namn. */
  const sayLetter = (letter: string, index: number) => {
    if (listening) return
    setPlaying(false)
    clearTimer()
    const run = ++soundRun.current
    setLitLetter(index)
    say(letterSound(letter, player.language))
    window.setTimeout(() => {
      if (soundRun.current === run) setLitLetter(null)
    }, 700)
  }

  /** 🔊 på kortet: ljuda ordet S–O–L (varje bokstav lyser när den ljudas) och säg sedan hela ordet. */
  const soundOut = async () => {
    if (!card || listening) return
    setPlaying(false)
    clearTimer()
    stopSpeaking()
    const run = ++soundRun.current
    const word = card.word
    const letters = [...word]
    for (let i = 0; i < letters.length; i++) {
      if (soundRun.current !== run) return
      setLitLetter(i)
      await speakAndWait(letterSound(letters[i], player.language), player.language, player.soundEnabled, 1500)
    }
    if (soundRun.current !== run) return
    setLitLetter(null)
    await speakAndWait(word.toLowerCase(), player.language, player.soundEnabled)
  }

  // Nytt kort: en pågående ljudning avbryts.
  useEffect(() => {
    soundRun.current++
    setLitLetter(null)
  }, [card?.id])

  // ---- Guide första gången och påminnelser när barnet är stilla ----
  const guideSteps = useMemo(
    () => [
      { target: 'card', text: t.guideFlip },
      ...(isTouchDevice ? [{ target: 'card', text: t.guideSwipe }] : []),
      { target: 'card', text: t.guideLetters },
      ...(showClickAnswers ? [{ target: 'hint', text: t.guideHint }] : []),
      ...(showMic && voiceSupported ? [{ target: 'mic', text: t.guideMic }] : []),
      { target: 'play', text: t.guidePlay },
    ],
    [t, showClickAnswers, showMic, voiceSupported],
  )
  const [guideStep, setGuideStep] = useState<number | null>(null)
  /** Vad som pulserar för att visa var barnet ska trycka: guidens steg eller en påminnelse. */
  const [nudge, setNudge] = useState<string | null>(null)

  // Första gången spelaren spelar i den här webbläsaren: starta guiden när första kortet syns
  // (bara om funktionen är påslagen, se FEATURES.firstTimeGuide).
  const guideChecked = useRef(false)
  useEffect(() => {
    if (!FEATURES.firstTimeGuide || !card || guideChecked.current) return
    guideChecked.current = true
    let seen = true
    try {
      seen = localStorage.getItem(guideKey(player.id)) === 'done'
    } catch {
      /* t.ex. privat läge: visa guiden */
      seen = false
    }
    if (!seen) setGuideStep(0)
  }, [card, player.id])

  // Varje steg i guiden sägs med rösten (iPhone/iPad: först efter barnets första tryck).
  useEffect(() => {
    if (guideStep !== null) say(guideSteps[guideStep]?.text ?? '')
  }, [guideStep, guideSteps, say])

  const finishGuide = () => {
    setGuideStep(null)
    stopSpeaking()
    try {
      localStorage.setItem(guideKey(player.id), 'done')
    } catch {
      /* gäller då bara den här gången */
    }
  }

  const nextGuideStep = () => {
    if (guideStep === null) return
    if (guideStep + 1 >= guideSteps.length) finishGuide()
    else setGuideStep(guideStep + 1)
  }

  // Påminnelse med rösten om barnet inte rört skärmen på IDLE_MS (högst två gånger per kort).
  const lastActivity = useRef(Date.now())
  const nudgesForCard = useRef(0)
  useEffect(() => {
    const mark = () => {
      lastActivity.current = Date.now()
    }
    window.addEventListener('pointerdown', mark)
    window.addEventListener('keydown', mark)
    return () => {
      window.removeEventListener('pointerdown', mark)
      window.removeEventListener('keydown', mark)
    }
  }, [])
  useEffect(() => {
    nudgesForCard.current = 0
    lastActivity.current = Date.now()
  }, [card?.id])
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!card || playing || solved || listening || busy || guideStep !== null || reward || showSettings) return
      if (Date.now() - lastActivity.current < IDLE_MS || nudgesForCard.current >= 2) return
      nudgesForCard.current += 1
      lastActivity.current = Date.now()
      const target = showMic && voiceSupported ? 'mic' : showClickAnswers && !hints ? 'hint' : 'card'
      say(target === 'mic' ? t.idleMic : target === 'hint' ? t.idleHint : t.idleFlip)
      setNudge(target)
      window.setTimeout(() => setNudge(null), 3500)
    }, 1000)
    return () => window.clearInterval(id)
  }, [card, playing, solved, listening, busy, guideStep, reward, showSettings, showMic, voiceSupported, showClickAnswers, hints, say, t])

  const highlight = guideStep !== null ? guideSteps[guideStep]?.target : nudge

  const togglePlaying = () => {
    clearTimer()
    stopSpeaking()
    setPlaying((p) => !p)
  }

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
      const options = await api.hint(card.id, player.language, mode)
      setHints(wrongTries.current >= EASIER_AFTER_WRONG ? easierHints(options, card.id, wrongIds) : options)
    } catch {
      setError(t.error)
    }
  }

  /** Skickar ett svar: en vald ledtråd eller ett inskrivet ord. */
  const answer = async (choice: { option?: HintOption; typedText?: string; spokenAlternatives?: string[] }) => {
    if (!card || busy || solved) return
    setBusy(true)
    try {
      const result = await api.answer({
        playerId: player.id,
        cardId: card.id,
        language: player.language,
        selectedCardId: choice.option?.cardId,
        typedText: choice.typedText,
        spokenAlternatives: choice.spokenAlternatives,
        // Redan besvarat rätt (man har gått tillbaka): räknas inte mot stjärnor och presenter.
        repeat: solvedIds.current.has(card.id),
      })
      setError(null)
      onSetProgress(result.correctSinceReward)
      const spoken = choice.spokenAlternatives
      const word = card.word.toLowerCase()
      if (result.correct) {
        solvedIds.current.add(card.id)
        playCorrect(player.soundEnabled)
        setSolved(true)
        setFlipped(true)
        // Talat svar: beröm med rösten som nämner ordet. Annars som tidigare.
        const praise = spoken ? pick(t.voiceCorrectPhrases)(word) : `${pick(t.correctPhrases)} ${word}!`
        if (spoken) setVoiceFeedback(praise)
        const speakPraise = spoken ? sayToVoice : say
        if (result.reward) {
          const earned = result.reward
          // Fyller presenten en skattkista (var tionde present, var hundrade blir en stor kista)? Då nämns kistan.
          const chest = chestFilledAt(rewards.length + 1)
          setRewards((r) => [...r, earned])
          setRewardChest(chest)
          playReward(player.soundEnabled)
          if (chest) playTreasure(player.soundEnabled, chest === 'big')
          const rewardText = chest === 'big' ? t.bigChestPhrase : chest === 'small' ? t.chestPhrase : t.rewardPhrase(earned.name)
          speakPraise(`${praise} ${rewardText}`)
          timer.current = window.setTimeout(() => setReward(earned), 1200)
        } else {
          speakPraise(praise)
          // Lite längre paus efter ett talat svar, så att den längre frasen hinner sägas klart.
          timer.current = window.setTimeout(() => void loadNext(), spoken ? AUTO_NEXT_MS + 1200 : AUTO_NEXT_MS)
        }
      } else if (spoken) {
        // Talat fel svar: säg snällt vad appen hörde och uppmuntra till ett nytt försök (inget skak eller vibration).
        // Efter två fel: tipsa om första bokstavens ljud, och visa ledtråd med två alternativ om klick är påslaget.
        wrongTries.current += 1
        playWrong(player.soundEnabled)
        const easier = wrongTries.current >= EASIER_AFTER_WRONG
        const startsWith = easier ? ` ${t.voiceStartsWith(letterSound([...card.word][0] ?? '', player.language))}` : ''
        const encouragement = pick(t.voiceWrongPhrases)(spoken[0].toLowerCase()) + startsWith
        setVoiceFeedback(encouragement)
        sayToVoice(encouragement)
        if (easier && showClickAnswers && !hints) void showHint()
      } else {
        const wrong = choice.option
        wrongTries.current += 1
        playWrong(player.soundEnabled)
        const nowWrong = wrong ? new Set(wrongIds).add(wrong.cardId) : wrongIds
        if (wrongTries.current >= EASIER_AFTER_WRONG && showClickAnswers) {
          if (hints) setHints(easierHints(hints, card.id, nowWrong))
          else void showHint()
        }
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
    if (reward) setArrivedId(reward.id)
    setReward(null)
    void loadNext()
  }

  return (
    <div className={`game mode-${mode.toLowerCase()} ${hints ? 'has-hints' : ''}`} data-highlight={highlight ?? undefined}>
      <header className="topbar">
        <button className="player-chip" onClick={onExit} title={t.changePlayer}>
          <PlayerAvatar player={player} size={44} version={photoVersion} />
          <span>{player.name}</span>
        </button>
        <span className="level-badge">
          <LevelStairs level={player.level} t={t} onSelect={(level) => level !== player.level && void onUpdatePlayer({ level })} />
          <CategoryIcons
            selected={player.categories}
            categories={categories}
            counts={cardCounts}
            t={t}
            onChange={(selected) => void onUpdatePlayer({ categories: selected })}
          />
        </span>
        <div className="topbar-actions">
          <SoundButton
            t={t}
            soundEnabled={player.soundEnabled}
            inputMode={player.inputMode}
            voiceNote={voiceNote}
            onToggleSound={() => void onUpdatePlayer({ soundEnabled: !player.soundEnabled })}
            onInputMode={changeInputMode}
          />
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
            <div
              className={`play-stack ${dragX || dragY ? 'dragging' : ''}`}
              data-guide="card"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              onTouchCancel={() => {
                swipeStart.current = null
                setDragX(0)
                setDragY(0)
                cancelLongPress()
              }}
              onContextMenu={(e) => e.preventDefault()}
            >
              <div className="deck" aria-hidden>
                <span />
                <span />
                <span />
              </div>
              {/* Ett tryck på kortet vänder det. Ett svep räknas inte som tryck (webbläsaren skickar då inget klick). */}
              <div
                className="swipe"
                onClick={flipCard}
                style={
                  dragX || dragY
                    ? { transform: `translate(${dragX}px, ${dragY}px) rotate(${dragX / 40}deg)` }
                    : undefined
                }
              >
              <div key={dealCount} className="deal">
                <WordCard
                  card={card}
                  mode={mode}
                  flipped={flipped}
                  shake={shake}
                  celebrate={solved}
                  litLetter={litLetter}
                  onLetter={sayLetter}
                  onSoundOut={() => void soundOut()}
                  soundOutLabel={t.soundOut}
                  category={categories.find((c) => c.code === card.category) ?? null}
                  showCategory={showCardCategory}
                  categoryPressing={categoryPressing}
                  onCategoryHold={toggleCardCategory}
                  categoryLabel={showCardCategory ? t.holdToHideCategory : t.holdToShowCategory}
                />
              </div>
              </div>
              {/* Under ett svep uppåt syns en 💡 under kortet, som "dras upp" tillsammans med kortet. */}
              {dragY < -10 && canShowHint && (
                <div className="swipe-hint-icon" aria-hidden style={{ opacity: Math.min(1, -dragY / 60) }}>
                  💡
                </div>
              )}
              {pressing && (
                <div className="press-ring" aria-hidden style={{ animationDuration: `${LONG_PRESS_MS}ms` }}>
                  <span>{playing ? '\u25A0\uFE0E' : '\u25B6\uFE0E'}</span>
                </div>
              )}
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
              onClick={flipCard}
            >
              🔄
            </button>
            {showClickAnswers && (
            <button
              className="round-btn"
              data-guide="hint"
              aria-label={t.hint}
              title={t.hint}
              disabled={!canShowHint}
              onClick={() => {
                setPlaying(false)
                void showHint()
              }}
            >
              💡
            </button>
            )}
            {showMic && (
              <button
                className={`round-btn mic-btn ${listening ? 'listening' : ''} ${voiceSupported ? '' : 'unavailable'}`}
                data-guide="mic"
                aria-label={listening ? t.stopListening : t.speakWord}
                title={listening ? t.stopListening : t.speakWord}
                aria-pressed={listening}
                disabled={!listening && (solved || busy)}
                onClick={listen}
              >
                🎤
              </button>
            )}
            {/* En knapp som växlar mellan ▶ (spela upp) och ■ (stoppa), som i en filmspelare (textvariant, inte emoji). */}
            <button
              className={`round-btn play-btn ${playing ? 'playing' : ''}`}
              data-guide="play"
              aria-label={playing ? t.stop : t.play}
              title={playing ? t.stop : t.play}
              aria-pressed={playing}
              onClick={playing ? stopPlaying : startPlaying}
            >
              <span aria-hidden>{playing ? '\u25A0\uFE0E' : '\u25B6\uFE0E'}</span>
            </button>
          </div>
        )}

        {/* Tal: uppmaning medan appen lyssnar, och sedan vad den hörde (så att barn och vuxna förstår svaret). */}
        {card && showMic && (listening || heard !== null) && (
          <p className={`heard ${listening ? 'listening' : ''}`} role="status">
            {listening ? t.sayTheWord : heard ? (
              <>
                {t.iHeard}: <b>{heard}</b>
                {voiceFeedback && <span className="voice-feedback">{voiceFeedback}</span>}
              </>
            ) : (
              t.heardNothing
            )}
          </p>
        )}

        {card && mode === 'SYMBOL' && showClickAnswers && (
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
        world={player.rewardWorld ?? 'GARDEN'}
        title={t.myThings}
        closeLabel={t.done}
        onSayName={(name) => say(name)}
        chestName={(big) => (big ? t.bigTreasureChest(PER_CHEST * CHESTS_PER_BIG) : t.treasureChest(PER_CHEST))}
        rewards={rewards}
        progress={player.correctSinceReward}
        goal={player.rewardEvery}
        arrivedId={arrivedId}
      />

      {reward && (
        <RewardOverlay
          reward={reward}
          title={t.rewardTitle}
          buttonText={t.keep}
          chest={rewardChest}
          chestText={rewardChest === 'big' ? t.newBigChest : t.newChest}
          onClose={closeReward}
        />
      )}
      {guideStep !== null && (
        <div className="guide-bubble" role="dialog" aria-live="polite">
          <span className="guide-hand" aria-hidden>
            👆
          </span>
          <p>{guideSteps[guideStep]?.text}</p>
          <div className="guide-actions">
            <button className="btn small" onClick={finishGuide}>
              {t.guideSkip}
            </button>
            <button className="btn primary small" onClick={nextGuideStep}>
              {guideStep + 1 >= guideSteps.length ? t.guideDone : t.guideNext}
            </button>
          </div>
        </div>
      )}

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
          onShowGuide={() => {
            setShowSettings(false)
            setGuideStep(0)
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}

/** Lättare ledtråd: bara rätt alternativ och ett fel (som inte redan valts). */
function easierHints(options: HintOption[], correctId: number, wrong: Set<number>): HintOption[] {
  const other = options.find((o) => o.cardId !== correctId && !wrong.has(o.cardId))
  return options.filter((o) => o.cardId === correctId || o === other)
}
