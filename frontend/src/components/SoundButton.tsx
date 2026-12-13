import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Texts } from '../i18n'
import type { InputMode } from '../types'

/** Så länge man håller inne 🔊 innan snabbmenyn "Svara med" öppnas. Kortare tryck slår av/på ljudet. */
const HOLD_MS = 600

const MODES: [InputMode, string][] = [
  ['CLICK', '👆'],
  ['VOICE', '🎤'],
  ['BOTH', '👆🎤'],
]

/**
 * Ljudknappen i spelets toppfält. Kort tryck: ljud av/på (som tidigare). Långt tryck: en liten snabbmeny ovanpå sidan
 * med "Svara med" klick / tal / tal + klick, samma inställning som i inställningspanelen. Tar ingen extra plats.
 * Tangentbord: Enter/mellanslag slår av/på ljudet, pil ned öppnar menyn.
 * <p>
 * voiceNote: förklaring när taligenkänning inte fungerar här; då är tal-valen nedtonade.
 */
export function SoundButton({ t, soundEnabled, inputMode, voiceNote, onToggleSound, onInputMode }: {
  t: Texts
  soundEnabled: boolean
  inputMode: InputMode
  voiceNote: string | null
  onToggleSound: () => void
  onInputMode: (mode: InputMode) => void
}) {
  const [pressing, setPressing] = useState(false)
  const [open, setOpen] = useState(false)
  const holdTimer = useRef<number | undefined>(undefined)
  /** Det pågående trycket har redan öppnat (eller stängt) menyn; klicket som följer ska inte slå av/på ljudet. */
  const handled = useRef(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => () => window.clearTimeout(holdTimer.current), [])

  // Ett tryck utanför eller Escape stänger menyn.
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', close)
    }
  }, [open])

  const start = () => {
    handled.current = false
    if (open) {
      // Tryck på knappen när menyn är öppen stänger den, utan att ändra ljudet.
      handled.current = true
      setOpen(false)
      return
    }
    setPressing(true)
    window.clearTimeout(holdTimer.current)
    holdTimer.current = window.setTimeout(() => {
      handled.current = true
      setPressing(false)
      setOpen(true)
    }, HOLD_MS)
  }

  const end = () => {
    window.clearTimeout(holdTimer.current)
    setPressing(false)
  }

  const choose = (mode: InputMode) => {
    setOpen(false)
    if (mode !== inputMode) onInputMode(mode)
  }

  const labels: Record<InputMode, string> = { CLICK: t.modeClick, VOICE: t.modeVoice, BOTH: t.modeBoth }

  return (
    <div className="sound-quick" ref={box}>
      <button
        className={`icon-btn sound-btn ${pressing ? 'pressing' : ''}`}
        aria-label={t.sound}
        aria-pressed={soundEnabled}
        aria-haspopup="menu"
        aria-expanded={open}
        title={`${t.sound} · ${t.answerWith}: ${labels[inputMode]} · ${t.holdForAnswerMode}`}
        style={{ '--hold': `${HOLD_MS}ms` } as CSSProperties}
        onPointerDown={start}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
        onContextMenu={(e) => e.preventDefault()}
        onClick={() => {
          if (handled.current) {
            handled.current = false
            return
          }
          onToggleSound()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
          }
        }}
      >
        {soundEnabled ? '🔊' : '🔇'}
        {/* Svarssättet syns direkt i hörnet: 👆 klick, 🎤 tal, 👆🎤 tal + klick */}
        <span className={`sound-mode-mark mode-${inputMode.toLowerCase()}`} aria-hidden>
          {inputMode !== 'VOICE' && <span>👆</span>}
          {inputMode !== 'CLICK' && <span>🎤</span>}
        </span>
      </button>
      {open && (
        <div className="sound-menu" role="menu" aria-label={t.answerWith}>
          <span className="sound-menu-title">{t.answerWith}</span>
          <div className="segmented nowrap">
            {MODES.map(([mode, icon]) => {
              const unavailable = mode !== 'CLICK' && voiceNote !== null
              return (
                <button
                  key={mode}
                  role="menuitemradio"
                  aria-checked={inputMode === mode}
                  aria-label={labels[mode]}
                  title={unavailable ? voiceNote ?? undefined : labels[mode]}
                  className={`${inputMode === mode ? 'active' : ''} ${unavailable ? 'unavailable' : ''}`}
                  onClick={() => choose(mode)}
                >
                  {icon}
                </button>
              )
            })}
          </div>
          {voiceNote && <small className="sound-menu-note">{voiceNote}</small>}
        </div>
      )}
    </div>
  )
}
