import { useEffect, useState } from 'react'
import type { Texts } from '../i18n'
import {
  loadVoiceSettings,
  onVoicesChanged,
  saveVoiceSettings,
  speak,
  voiceQuality,
  voicesFor,
  type VoiceSettings,
} from '../speech'
import type { Language } from '../types'

/** Välj röst, hastighet och tonhöjd för uppläsningen. Sparas i webbläsaren per språk. */
export function VoicePicker({ t, language }: { t: Texts; language: Language }) {
  const [voices, setVoices] = useState(() => voicesFor(language))
  const [settings, setSettings] = useState<VoiceSettings>(() => loadVoiceSettings(language))

  useEffect(() => {
    setVoices(voicesFor(language))
    setSettings(loadVoiceSettings(language))
    return onVoicesChanged(() => setVoices(voicesFor(language)))
  }, [language])

  const update = (change: Partial<VoiceSettings>) => {
    const next = { ...settings, ...change }
    setSettings(next)
    saveVoiceSettings(language, next)
  }

  const test = (s: VoiceSettings = settings) => speak(t.voiceSample, language, true, s)
  const hasGoodVoice = voices.some((v) => voiceQuality(v) === 'good')

  if (voices.length === 0) {
    return <p className="muted">{t.noVoices}</p>
  }

  return (
    <div className="voice-picker">
      <div className="voice-row">
        <select
          value={settings.voiceUri}
          aria-label={t.voice}
          onChange={(e) => {
            const next = { ...settings, voiceUri: e.target.value }
            update({ voiceUri: e.target.value })
            test(next)
          }}
        >
          <option value="">{t.voiceAuto(voices[0].name)}</option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {voiceQuality(v) === 'good' ? '★ ' : ''}
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
        <button type="button" className="btn small" aria-label={t.testVoice} title={t.testVoice} onClick={() => test()}>
          ▶️
        </button>
      </div>
      <label className="slider">
        <span>🐢</span>
        <input
          type="range"
          min={0.7}
          max={1.2}
          step={0.05}
          value={settings.rate}
          aria-label={t.voiceRate}
          onChange={(e) => update({ rate: Number(e.target.value) })}
          onPointerUp={() => test()}
        />
        <span>🐇</span>
      </label>
      <label className="slider">
        <span>🔉</span>
        <input
          type="range"
          min={0.8}
          max={1.3}
          step={0.05}
          value={settings.pitch}
          aria-label={t.voicePitch}
          onChange={(e) => update({ pitch: Number(e.target.value) })}
          onPointerUp={() => test()}
        />
        <span>🎵</span>
      </label>
      {!hasGoodVoice && <p className="muted voice-tip">{t.voiceTip}</p>}
    </div>
  )
}
