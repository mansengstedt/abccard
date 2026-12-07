import type { Language } from './types'

/**
 * Röst-utdata (text-till-tal) via Web Speech API, samt förberedelse för röst-indata
 * (taligenkänning) som används i VOICE/BOTH-läge i en senare version.
 */

const LOCALES: Record<Language, string> = { sv: 'sv-SE', en: 'en-GB' }

let voices: SpeechSynthesisVoice[] = []

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  voices = window.speechSynthesis.getVoices()
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices()
  window.speechSynthesis.addEventListener('voiceschanged', loadVoices)
}

/** Föredra lokala, "trevliga" röster för språket om de finns. */
function voiceFor(language: Language): SpeechSynthesisVoice | undefined {
  const locale = LOCALES[language]
  const prefix = language
  const candidates = voices.filter((v) => v.lang === locale || v.lang.toLowerCase().startsWith(prefix))
  const preferred = ['Alva', 'Klara', 'Samantha', 'Karen', 'Serena', 'Google']
  return (
    candidates.find((v) => preferred.some((p) => v.name.includes(p))) ??
    candidates.find((v) => v.localService) ??
    candidates[0]
  )
}

export function speak(text: string, language: Language, enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const synth = window.speechSynthesis
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = LOCALES[language]
  const voice = voiceFor(language)
  if (voice) utterance.voice = voice
  utterance.rate = 0.9
  utterance.pitch = 1.15
  synth.speak(utterance)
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
