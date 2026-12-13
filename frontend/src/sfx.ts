/**
 * Korta ljudeffekter, syntetiserade med Web Audio (inga ljudfiler): ett glatt pling vid rätt svar,
 * ett mjukt och neutralt ljud vid fel svar (aldrig ett "fel"-ljud) och en liten melodi vid en present.
 * Spelas bara när spelarens ljud är på. iPhone/iPad: följer ljudlöst läge.
 */

let context: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!context) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    context = new Ctor()
  }
  if (context.state === 'suspended') void context.resume()
  return context
}

/** iOS och Chrome startar ljudet först efter ett tryck; det första trycket väcker det. */
export function unlockSoundsOnFirstTouch() {
  if (typeof window === 'undefined') return
  const unlock = () => {
    audio()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
}

/** En ton med mjuk början och slut, så att det inte klickar. */
function tone(ctx: AudioContext, freq: number, start: number, duration: number, type: OscillatorType, volume: number) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + duration + 0.05)
}

/** Rätt svar: två ljusa toner uppåt (A5 → E6). */
export function playCorrect(enabled: boolean) {
  const ctx = enabled ? audio() : null
  if (!ctx) return
  const t = ctx.currentTime
  tone(ctx, 880, t, 0.18, 'sine', 0.16)
  tone(ctx, 1318.5, t + 0.12, 0.32, 'sine', 0.14)
}

/** Fel svar: en mjuk, låg och kort ton nedåt – vänlig, inte ett "fel"-ljud. */
export function playWrong(enabled: boolean) {
  const ctx = enabled ? audio() : null
  if (!ctx) return
  const t = ctx.currentTime
  tone(ctx, 392, t, 0.16, 'triangle', 0.07)
  tone(ctx, 330, t + 0.1, 0.24, 'triangle', 0.06)
}

/** Present: en glad liten melodi (C–E–G–C). */
/**
 * Ny skattkista: en kistlock-"duns", en uppåtgående arpeggio och glittrande höga toner. Den stora kistan får ett
 * längre glitter. Spelas efter present-ljudet.
 */
export function playTreasure(enabled: boolean, big: boolean, delay = 0.5) {
  const ctx = enabled ? audio() : null
  if (!ctx) return
  const t = ctx.currentTime + delay
  tone(ctx, 196, t, 0.18, 'triangle', 0.18) // locket öppnas
  ;[392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(ctx, f, t + 0.12 + i * 0.07, 0.35, 'sine', 0.11))
  const sparkles = big ? 10 : 5
  for (let i = 0; i < sparkles; i++) {
    tone(ctx, 1568 + ((i * 523) % 1600), t + 0.6 + i * 0.09, 0.22, 'sine', 0.06)
  }
}

export function playReward(enabled: boolean) {
  const ctx = enabled ? audio() : null
  if (!ctx) return
  const t = ctx.currentTime
  ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(ctx, f, t + i * 0.11, 0.3, 'sine', 0.13))
}
