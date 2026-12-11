import { isSpeechRecognitionSupported, speechRecognitionProblem } from '../speech'
import { useEffect, useState, type ReactNode } from 'react'
import { FEATURES } from '../features'
import type { Texts } from '../i18n'
import { AbcIcon } from './AbcIcon'
import { LevelStairs } from './LevelStairs'
import { VoicePicker } from './VoicePicker'
import type { CardMode, CardOrder, RewardWorld, Category, InputMode, Language, Player, PlayerUpdate } from '../types'
import { confirmUpper } from '../ui'

const REWARD_OPTIONS = [0, 1, 3, 5, 10]

interface Props {
  t: Texts
  player: Player
  categories: Category[]
  onChange: (update: PlayerUpdate) => void
  onChangePicture: () => void
  /** Antal insamlade presenter; knappen för att nollställa visas bara när det finns något att nollställa. */
  rewardCount: number
  onResetRewards: () => void
  onClose: () => void
  /** Visa guiden för första gången igen. */
  onShowGuide: () => void
}

/**
 * Växla en kategori. Tom lista betyder "alla". Från "alla" ger ett klick bara den kategorin;
 * avmarkeras den sista, eller markeras alla, blir det "alla" igen.
 */
export function toggleCategory(selected: string[], code: string, all: Category[]): string[] {
  if (selected.length === 0) return [code]
  const next = selected.includes(code) ? selected.filter((c) => c !== code) : [...selected, code]
  if (next.length === 0 || next.length >= all.length) return []
  return all.map((c) => c.code).filter((c) => next.includes(c))
}

/** Byt användarnamn. Sparas med ✔️, Enter eller när fältet lämnas. */
function NameField({ t, name, onSave }: { t: Texts; name: string; onSave: (name: string) => void }) {
  const [value, setValue] = useState(name)
  useEffect(() => setValue(name), [name])
  const trimmed = value.trim()
  const changed = trimmed.length > 0 && trimmed !== name
  const save = () => {
    if (changed) onSave(trimmed)
    else setValue(name)
  }
  return (
    <form
      className="setting"
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
    >
      <label htmlFor="player-name">{t.name}</label>
      <div className="name-row">
        <input
          id="player-name"
          value={value}
          maxLength={50}
          autoComplete="off"
          onChange={(e) => setValue(e.target.value)}
          onBlur={save}
        />
        <button type="submit" className="btn primary small" disabled={!changed} aria-label={t.save} title={t.save}>
          ✔️
        </button>
      </div>
    </form>
  )
}

const voiceSupported = isSpeechRecognitionSupported()

export function SettingsPanel({ t, player, categories, onChange, onChangePicture, rewardCount, onResetRewards, onClose, onShowGuide }: Props) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="panel settings" onClick={(e) => e.stopPropagation()}>
        <h2>{t.settings}</h2>

        {/* Namn och profilbild på samma rad */}
        <div className="setting-row name-photo">
          <NameField t={t} name={player.name} onSave={(name) => onChange({ name })} />
          <button className="btn secondary small" onClick={onChangePicture} aria-label={t.changePicture} title={t.changePicture}>
            📷
          </button>
        </div>

        <div className="setting inline">
          <span>{t.language}</span>
          <div className="segmented">
            {(['sv', 'en'] as Language[]).map((l) => (
              <button
                key={l}
                className={player.language === l ? 'active' : ''}
                onClick={() => onChange({ language: l })}
              >
                {l === 'sv' ? '🇸🇪 Svenska' : '🇬🇧 English'}
              </button>
            ))}
          </div>
        </div>

        <div className="setting inline">
          <span>{t.cardMode}</span>
          <div className="segmented">
            {(
              [
                ['TEXT', <AbcIcon />, t.modeText, t.modeTextHelp],
                ['SYMBOL', <span aria-hidden>🖼️</span>, t.modeSymbol, t.modeSymbolHelp],
              ] as [CardMode, ReactNode, string, string][]
            ).map(([mode, icon, label, help]) => (
              <button
                key={mode}
                className={`mode-choice ${player.cardMode === mode ? 'active' : ''}`}
                aria-label={label}
                title={`${label}: ${help}`}
                onClick={() => onChange({ cardMode: mode })}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>

        <div className="setting inline">
          <span>{t.cardOrder}</span>
          <div className="segmented">
            {(
              [
                ['RANDOM', '🔀', t.orderRandom],
                ['SORTED', '🔤', t.orderSorted],
              ] as [CardOrder, string, string][]
            ).map(([order, icon, label]) => (
              <button
                key={order}
                className={`mode-choice ${(player.cardOrder ?? 'RANDOM') === order ? 'active' : ''}`}
                aria-label={label}
                aria-pressed={(player.cardOrder ?? 'RANDOM') === order}
                title={label}
                onClick={() => onChange({ cardOrder: order })}
              >
                <span aria-hidden>{icon}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Presentvärld: var barnets presenter placeras */}
        <div className="setting">
          <span>{t.rewardWorld}</span>
          <div className="segmented nowrap world-choices">
            {(
              [
                ['GARDEN', '🌳'],
                ['SEA', '🐠'],
                ['SPACE', '🚀'],
                ['CASTLE', '🏰'],
                ['JUNGLE', '🌴'],
              ] as [RewardWorld, string][]
            ).map(([world, icon]) => (
              <button
                key={world}
                className={`mode-choice ${(player.rewardWorld ?? 'GARDEN') === world ? 'active' : ''}`}
                aria-label={t.worlds[world]}
                aria-pressed={(player.rewardWorld ?? 'GARDEN') === world}
                title={t.worlds[world]}
                onClick={() => onChange({ rewardWorld: world })}
              >
                <span aria-hidden>{icon}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Uppspelning (▶): hur länge kortet och det vända kortet visas */}
        <div className="setting">
          <span>{t.playTimes}</span>
          <div className="play-times">
            <SecondsStepper
              label={t.playFront}
              icon="🃏"
              value={player.playFrontSeconds ?? 3}
              t={t}
              onChange={(v) => onChange({ playFrontSeconds: v })}
            />
            <SecondsStepper
              label={t.playBack}
              icon="🔄"
              value={player.playBackSeconds ?? 2}
              t={t}
              onChange={(v) => onChange({ playBackSeconds: v })}
            />
          </div>
        </div>

        {/* Nivåsiffror och trappan på samma rad */}
        <div className="setting inline">
          <span>{t.level}</span>
          <div className="level-row">
            <div className="segmented">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} className={player.level === n ? 'active' : ''} onClick={() => onChange({ level: n })}>
                  {n}
                </button>
              ))}
            </div>
            <LevelStairs level={player.level} t={t} size={0.7} onSelect={(level) => onChange({ level })} />
          </div>
        </div>

        <div className="setting">
          <span>{t.categories}</span>
          <div className="segmented">
            <button
              className={player.categories.length === 0 ? 'active' : ''}
              onClick={() => onChange({ categories: [] })}
            >
              {t.all}
            </button>
            {categories.map((c) => (
              <button
                key={c.code}
                className={player.categories.includes(c.code) ? 'active' : ''}
                onClick={() => onChange({ categories: toggleCategory(player.categories, c.code, categories) })}
              >
                <span aria-hidden>{c.icon}</span> {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="setting inline">
          <span>{t.sound}</span>
          <div className="segmented">
            <button
              className={player.soundEnabled ? 'active' : ''}
              aria-label={t.sound}
              onClick={() => onChange({ soundEnabled: true })}
            >
              🔊
            </button>
            <button className={!player.soundEnabled ? 'active' : ''} onClick={() => onChange({ soundEnabled: false })}>
              🔇
            </button>
          </div>
        </div>

        {player.soundEnabled && (
          <div className="setting">
            <span>{t.voice}</span>
            <VoicePicker t={t} language={player.language} />
          </div>
        )}

        <div className="setting">
          <span>{t.rewardEvery}</span>
          <div className="reward-row">
            <div className="segmented nowrap">
              {REWARD_OPTIONS.map((n) => (
                <button
                  key={n}
                  className={player.rewardEvery === n ? 'active' : ''}
                  onClick={() => onChange({ rewardEvery: n })}
                >
                  {n === 0 ? t.off : n}
                </button>
              ))}
            </div>
            {(rewardCount > 0 || player.correctSinceReward > 0) && (
              <button
                className="btn secondary small reset-rewards"
                aria-label={t.resetRewards}
                title={t.resetRewards}
                onClick={() => confirmUpper(t.confirmResetRewards(player.name, rewardCount)) && onResetRewards()}
              >
                🗑️ {rewardCount}
              </button>
            )}
          </div>
        </div>

        {/* Alla tre svarssätt på samma rad; tal är inte klart än */}
        <div className="setting">
          <span>{t.answerWith}</span>
          <div className="segmented nowrap">
            {(
              [
                ['CLICK', t.modeClick],
                ['VOICE', t.modeVoice],
                ['BOTH', t.modeBoth],
              ] as [InputMode, string][]
            ).map(([mode, label]) => (
              <button
                key={mode}
                className={player.inputMode === mode ? 'active' : ''}
                title={mode !== 'CLICK' && !voiceSupported ? t.voiceUnsupported : undefined}
                onClick={() => onChange({ inputMode: mode })}
              >
                {label}
              </button>
            ))}
          </div>
          {player.inputMode !== 'CLICK' && (
            <small className="voice-note">{voiceSupported ? t.voiceHelp : speechRecognitionProblem() === 'insecure' ? t.voiceNeedsHttps : speechRecognitionProblem() === 'ios-browser' ? t.voiceUseSafari : t.voiceUnsupported}</small>
          )}
        </div>

        <div className="settings-footer">
          {FEATURES.firstTimeGuide && (
            <button className="btn small" onClick={onShowGuide}>
              👆 {t.showGuide}
            </button>
          )}
          <button className="btn primary" onClick={onClose}>
            {t.done}
          </button>
        </div>
      </div>
    </div>
  )
}

const MIN_SECONDS = 1
const MAX_SECONDS = 30

/** − 3 s + : antal sekunder (1–30) med stora knappar som fungerar bra på mobil. */
function SecondsStepper({ label, icon, value, t, onChange }: {
  label: string
  icon: string
  value: number
  t: Texts
  onChange: (value: number) => void
}) {
  return (
    <div className="seconds-stepper" role="group" aria-label={label} title={label}>
      <span className="seconds-label" aria-hidden>{icon}</span>
      <button aria-label={`${label}: ${t.fewerSeconds}`} disabled={value <= MIN_SECONDS} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span className="seconds-value" aria-live="polite">
        {value} s
      </span>
      <button aria-label={`${label}: ${t.moreSeconds}`} disabled={value >= MAX_SECONDS} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  )
}
