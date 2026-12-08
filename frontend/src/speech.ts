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
// Taligenkänning (för kommande VOICE/BOTH-läge)
// ---------------------------------------------------------------------------

/** Minimal typning av webbläsarens SpeechRecognition (finns inte i lib.dom för alla webbläsare). */
interface RecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: unknown) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
}

type RecognitionCtor = new () => RecognitionLike

function recognitionCtor(): RecognitionCtor | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export function isSpeechRecognitionSupported(): boolean {
  return recognitionCtor() !== undefined
}

/**
 * Lyssnar efter ett ord och returnerar alla alternativa tolkningar. Svaret skickas till backend
 * som `spokenText`, där det jämförs med kortets ord med tillåten avvikelse (speech.max.distance).
 */
export function listenOnce(language: Language): Promise<string[]> {
  const Ctor = recognitionCtor()
  if (!Ctor) return Promise.reject(new Error('Taligenkänning stöds inte i den här webbläsaren'))
  return new Promise((resolve, reject) => {
    const rec = new Ctor()
    rec.lang = LOCALES[language]
    rec.interimResults = false
    rec.maxAlternatives = 5
    let done = false
    rec.onresult = (e) => {
      done = true
      const first = e.results[0]
      const alternatives: string[] = []
      for (let i = 0; i < first.length; i++) alternatives.push(first[i].transcript)
      resolve(alternatives)
    }
    rec.onerror = (e) => {
      done = true
      reject(e)
    }
    rec.onend = () => {
      if (!done) resolve([])
    }
    rec.start()
  })
}
