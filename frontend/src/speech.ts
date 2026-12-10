import type { Language } from './types'

/**
 * Röst-utdata (text-till-tal) via Web Speech API, samt förberedelse för röst-indata
 * (taligenkänning) som används i VOICE/BOTH-läge i en senare version.
 */

const LOCALES: Record<Language, string> = { sv: 'sv-SE', en: 'en-GB' }

/** Röstinställningar per språk, sparade i webbläsaren (rösterna skiljer sig mellan enheter). */
export interface VoiceSettings {
  /** voiceURI för vald röst; tom = bästa tillgängliga. */
  voiceUri: string
  /** Talhastighet, 0.7–1.2. */
  rate: number
  /** Tonhöjd, 0.8–1.3. 1.0 låter naturligast för de flesta röster. */
  pitch: number
}

const DEFAULT_SETTINGS: VoiceSettings = { voiceUri: '', rate: 0.95, pitch: 1.0 }

let voices: SpeechSynthesisVoice[] = []
const listeners = new Set<() => void>()

function supported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function loadVoices() {
  if (!supported()) return
  voices = window.speechSynthesis.getVoices()
  listeners.forEach((l) => l())
}

if (supported()) {
  loadVoices()
  window.speechSynthesis.addEventListener('voiceschanged', loadVoices)
}

/** Anropas när webbläsaren har laddat (fler) röster. Returnerar en funktion som avregistrerar. */
export function onVoicesChanged(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Grov kvalitetspoäng utifrån röstens namn. Neurala/förbättrade röster låter betydligt mer naturliga:
 * macOS "Förbättrad"/"Premium"/"Enhanced", Edge "… Online (Natural)", Chrome "Google …".
 */
function quality(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase()
  let score = 0
  if (/(natural|neural|online)/.test(n)) score += 6
  if (/(premium)/.test(n)) score += 5
  if (/(enhanced|förbättrad|forbattrad|improved)/.test(n)) score += 4
  if (n.includes('google')) score += 2
  if (/(compact|kompakt|eloquence)/.test(n)) score -= 3
  // Roliga specialröster i macOS (Bells, Bubbles, …) passar inte här.
  if (/(bells|bubbles|bad news|good news|boing|jester|organ|superstar|trinoids|whisper|wobble|zarvox|cellos)/.test(n)) score -= 10
  return score
}

/** Röster för språket, bäst först. */
export function voicesFor(language: Language): SpeechSynthesisVoice[] {
  const locale = LOCALES[language].toLowerCase()
  return voices
    .filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(language))
    .sort(
      (a, b) =>
        quality(b) - quality(a) ||
        Number(b.lang.replace('_', '-').toLowerCase() === locale) - Number(a.lang.replace('_', '-').toLowerCase() === locale) ||
        a.name.localeCompare(b.name),
    )
}

export function voiceQuality(v: SpeechSynthesisVoice): 'good' | 'ok' {
  return quality(v) >= 4 ? 'good' : 'ok'
}

const storageKey = (language: Language) => `abccard.voice.${language}`

export function loadVoiceSettings(language: Language): VoiceSettings {
  try {
    const raw = localStorage.getItem(storageKey(language))
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveVoiceSettings(language: Language, settings: VoiceSettings) {
  try {
    localStorage.setItem(storageKey(language), JSON.stringify(settings))
  } catch {
    /* t.ex. privat läge – inställningen gäller då bara tills sidan laddas om */
  }
}

function voiceFor(language: Language, settings: VoiceSettings): SpeechSynthesisVoice | undefined {
  const candidates = voicesFor(language)
  return candidates.find((v) => v.voiceURI === settings.voiceUri) ?? candidates[0]
}

/**
 * Läser upp texten. Varje mening blir ett eget yttrande, vilket ger naturligare betoning
 * än en lång mening med flera utrop.
 */
export function speak(text: string, language: Language, enabled: boolean, override?: VoiceSettings) {
  if (!enabled || !supported()) return
  const synth = window.speechSynthesis
  synth.cancel()
  const settings = override ?? loadVoiceSettings(language)
  const voice = voiceFor(language, settings)
  const sentences = text.match(/[^.!?]+[.!?]*/g)?.map((x) => x.trim()).filter(Boolean) ?? [text]
  for (const sentence of sentences) {
    const utterance = new SpeechSynthesisUtterance(sentence)
    utterance.lang = voice?.lang ?? LOCALES[language]
    if (voice) utterance.voice = voice
    utterance.rate = settings.rate
    utterance.pitch = settings.pitch
    synth.speak(utterance)
  }
}

/**
 * Läser upp texten och väntar tills den är klar (eller högst maxMs). Med ljudet av väntar den en kort stund,
 * så att t.ex. ljudandet av ett ord ändå visas bokstav för bokstav.
 */
export function speakAndWait(text: string, language: Language, enabled: boolean, maxMs = 3000): Promise<void> {
  return new Promise((resolve) => {
    if (!enabled || !supported()) {
      window.setTimeout(resolve, 650)
      return
    }
    const settings = loadVoiceSettings(language)
    const voice = voiceFor(language, settings)
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = voice?.lang ?? LOCALES[language]
    if (voice) utterance.voice = voice
    utterance.rate = settings.rate
    utterance.pitch = settings.pitch
    let done = false
    const finish = () => {
      if (done) return
      done = true
      window.clearTimeout(timer)
      resolve()
    }
    const timer = window.setTimeout(finish, maxMs)
    utterance.onend = finish
    utterance.onerror = finish
    window.speechSynthesis.speak(utterance)
  })
}

/**
 * Bokstavens LJUD (inte namnet): "sss" för S, "mmm" för M, vokalerna som de låter.
 * Talsyntesen är gjord för ord, så ljuden är närmevärden: långa konsonanter skrivs dubbelt och tonlösa
 * klusiler (P, T, K) får en kort vokal efter sig, annars hörs de inte. Justera här om något låter fel.
 */
const LETTER_SOUNDS: Record<Language, Record<string, string>> = {
  sv: {
    A: 'a', B: 'bö', C: 'sss', D: 'dö', E: 'e', F: 'fff', G: 'gö', H: 'hö', I: 'i', J: 'jjj', K: 'kö', L: 'lll',
    M: 'mmm', N: 'nnn', O: 'o', P: 'pö', Q: 'kö', R: 'rrr', S: 'sss', T: 'tö', U: 'u', V: 'vvv', W: 'vvv',
    X: 'ks', Y: 'y', Z: 'sss', Å: 'å', Ä: 'ä', Ö: 'ö',
  },
  en: {
    A: 'ah', B: 'buh', C: 'kuh', D: 'duh', E: 'eh', F: 'fff', G: 'guh', H: 'huh', I: 'ih', J: 'juh', K: 'kuh',
    L: 'lll', M: 'mmm', N: 'nnn', O: 'oh', P: 'puh', Q: 'kwuh', R: 'rrr', S: 'sss', T: 'tuh', U: 'uh', V: 'vvv',
    W: 'wuh', X: 'ks', Y: 'yuh', Z: 'zzz',
  },
}

export function letterSound(letter: string, language: Language): string {
  return LETTER_SOUNDS[language][letter.toUpperCase()] ?? letter
}

/**
 * iOS/iPadOS (Safari och appar på hemskärmen) spelar bara upp tal som startats i en användarhändelse.
 * Berömmet sägs först när svaret kommit från servern, alltså utanför klicket. Ett tyst yttrande vid
 * första trycket "låser upp" talsyntesen för resten av sessionen.
 */
export function unlockSpeechOnFirstTouch() {
  if (!supported()) return
  const unlock = () => {
    const u = new SpeechSynthesisUtterance(' ')
    u.volume = 0
    window.speechSynthesis.speak(u)
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock, { once: true })
  window.addEventListener('keydown', unlock, { once: true })
}

/** Kort vibration (Android) som extra återkoppling vid fel svar. iOS saknar stöd och ignorerar anropet. */
export function vibrate(ms = 120) {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* inte tillgängligt */
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
}

// ---------------------------------------------------------------------------
// Taligenkänning (svar med rösten i läge VOICE/BOTH)
// ---------------------------------------------------------------------------

/** Minimal typning av webbläsarens SpeechRecognition (finns inte i lib.dom för alla webbläsare). */
interface RecognitionResultLike extends ArrayLike<{ transcript: string }> {
  isFinal?: boolean
}
interface RecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: { resultIndex?: number; results: ArrayLike<RecognitionResultLike> }) => void) | null
  onerror: ((e: { error?: string }) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
  onaudiostart: (() => void) | null
  onspeechstart: (() => void) | null
  onspeechend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}

type RecognitionCtor = new () => RecognitionLike

function recognitionCtor(): RecognitionCtor | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

/**
 * Andra webbläsare än Safari på iPhone/iPad (Chrome, Firefox, Edge …) bygger på iOS inbyggda webbvy. Där finns
 * taligenkänningen, och mikrofonen startar, men den hör aldrig något tal (provat: Chrome på iPhone).
 * Safari fungerar. Känns igen på användaragentens CriOS/FxiOS/EdgiOS/OPiOS m.fl.
 */
function isNonSafariIosBrowser(): boolean {
  const ua = navigator.userAgent
  return /(iPhone|iPad|iPod)/.test(ua) && /(CriOS|FxiOS|EdgiOS|OPiOS|GSA|DuckDuckGo|YaBrowser)/.test(ua)
}

/**
 * Varför taligenkänning inte går att använda här, eller null om den går:
 * 'insecure' = sidan är öppnad över http (t.ex. http://192.168.x.x:5173); mikrofonen kräver https eller localhost.
 * 'ios-browser' = annan webbläsare än Safari på iPhone/iPad; använd Safari.
 * 'unsupported' = webbläsaren saknar taligenkänning (t.ex. Firefox på dator).
 */
export function speechRecognitionProblem(): 'insecure' | 'ios-browser' | 'unsupported' | null {
  if (typeof window === 'undefined') return 'unsupported'
  if (!window.isSecureContext) return 'insecure'
  if (isNonSafariIosBrowser()) return 'ios-browser'
  return recognitionCtor() === undefined ? 'unsupported' : null
}

/** Finns taligenkänning i webbläsaren? (Chrome, Edge, Safari ja; Firefox nej.) Kräver dessutom https eller localhost. */
export function isSpeechRecognitionSupported(): boolean {
  return speechRecognitionProblem() === null
}

/** Varför lyssningen misslyckades: inget stöd, mikrofonen nekad eller annat fel (t.ex. inget nätverk). */
export class ListenError extends Error {
  constructor(readonly reason: 'unsupported' | 'denied' | 'failed', message: string) {
    super(message)
  }
}

/** Pågående lyssning: resultatet, ett sätt att avbryta (då blir resultatet en tom lista) och en händelselogg för felsökning. */
export interface Listening {
  result: Promise<string[]>
  cancel: () => void
  /** Händelser i ordning, t.ex. "start audio speech interim:1 end". Loggas i konsolen (console.debug) vid problem. */
  events: string[]
}

/** Ingen början på tal inom så lång tid avbryter lyssningen. När barnet börjat prata gäller taligenkänningens egen slut-detektering. */
const LISTEN_TIMEOUT_MS = 8000

/**
 * Lyssnar efter ett ord ("tryck och prata") och ger alla alternativa tolkningar, bäst först.
 * Inga start- eller stoppord behövs: taligenkänningen slutar själv när barnet tystnar.
 * Måste anropas direkt i en tryckhändelse (iOS kräver det för mikrofonen).
 * <p>
 * Safari på iPhone/iPad levererar ibland bara preliminära (interim) resultat och avslutar utan något slutgiltigt.
 * Därför begärs preliminära resultat, det senaste sparas, och det används om lyssningen tar slut utan slutresultat.
 * Svaret skickas till backend som spokenAlternatives och rättas med tillåten avvikelse (speech.max.distance).
 */
export function listenOnce(language: Language, timeoutMs = LISTEN_TIMEOUT_MS): Listening {
  const events: string[] = []
  const Ctor = recognitionCtor()
  if (!Ctor || !isSpeechRecognitionSupported()) {
    return {
      result: Promise.reject(new ListenError('unsupported', 'Taligenkänning stöds inte här')),
      cancel: () => {},
      events,
    }
  }
  // Appens egen röst får inte höras av mikrofonen ("Bravo …" tolkat som ett svar). Avbryt bara om något faktiskt
  // talas: cancel() i onödan kan på iOS påverka ljudsessionen precis när mikrofonen ska starta.
  if (window.speechSynthesis?.speaking || window.speechSynthesis?.pending) stopSpeaking()
  const rec = new Ctor()
  rec.lang = LOCALES[language]
  rec.continuous = false
  rec.interimResults = true
  rec.maxAlternatives = 5
  let settled = false
  let timer: number | undefined
  /** Senaste (preliminära) tolkningar, används om lyssningen slutar utan slutresultat. */
  let latest: string[] = []
  const result = new Promise<string[]>((resolve, reject) => {
    const finish = (value: string[] | ListenError) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      if (value instanceof ListenError) reject(value)
      else resolve(value)
    }
    const abort = () => {
      try {
        rec.abort()
      } catch {
        /* redan stoppad */
      }
    }
    rec.onstart = () => events.push('start')
    rec.onaudiostart = () => events.push('audio')
    rec.onspeechstart = () => {
      events.push('speech')
      window.clearTimeout(timer) // barnet pratar: låt taligenkänningen avgöra när det är slut
      timer = window.setTimeout(() => {
        events.push('timeout2')
        try {
          rec.stop() // stop (inte abort) ger det som hörts hittills
        } catch {
          /* redan stoppad */
        }
      }, timeoutMs)
    }
    rec.onspeechend = () => events.push('speechend')
    rec.onresult = (e) => {
      const last = e.results[e.results.length - 1]
      if (!last) return
      const alternatives: string[] = []
      for (let i = 0; i < last.length; i++) {
        const text = last[i]?.transcript?.trim()
        if (text && !alternatives.includes(text)) alternatives.push(text)
      }
      events.push(last.isFinal ? `final:${alternatives.length}` : `interim:${alternatives.length}`)
      if (alternatives.length > 0) latest = alternatives
      if (last.isFinal && latest.length > 0) finish(latest)
    }
    rec.onerror = (e) => {
      events.push(`error:${e.error ?? '?'}`)
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        finish(new ListenError('denied', 'Mikrofonen eller taligenkänningen är inte tillåten'))
      } else if (e.error === 'no-speech' || e.error === 'aborted') {
        finish(latest)
      } else {
        finish(new ListenError('failed', `Taligenkänningen misslyckades (${e.error ?? 'okänt fel'})`))
      }
    }
    rec.onend = () => {
      events.push('end')
      finish(latest)
    }
    timer = window.setTimeout(() => {
      events.push('timeout')
      abort()
      finish(latest)
    }, timeoutMs)
    try {
      rec.start()
    } catch (err) {
      events.push('start-failed')
      finish(new ListenError('failed', `Kunde inte starta mikrofonen (${String(err)})`))
    }
  })
  return {
    result,
    cancel: () => {
      try {
        rec.abort()
      } catch {
        /* redan stoppad */
      }
    },
    events,
  }
}
