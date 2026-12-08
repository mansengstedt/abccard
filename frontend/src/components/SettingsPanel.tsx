import { useEffect, useState, type ReactNode } from 'react'
import type { Texts } from '../i18n'
import { AbcIcon } from './AbcIcon'
import { LevelStairs } from './LevelStairs'
import { VoicePicker } from './VoicePicker'
import type { CardMode, Category, InputMode, Language, Player, PlayerUpdate } from '../types'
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
}

/** Språk, nivå, ljud, svarsläge och belöningsintervall för vald spelare. */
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

export function SettingsPanel({ t, player, categories, onChange, onChangePicture, rewardCount, onResetRewards, onClose }: Props) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="panel settings" onClick={(e) => e.stopPropagation()}>
        <h2>{t.settings}</h2>

        <NameField t={t} name={player.name} onSave={(name) => onChange({ name })} />

        <button className="btn secondary" onClick={onChangePicture}>
          📷 {t.changePicture}
        </button>

        <div className="setting">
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

        <div className="setting">
          <span>{t.cardMode}</span>
          <div className="segmented">
            {(
              [
                ['TEXT', <AbcIcon />, t.modeText],
                ['SYMBOL', <span aria-hidden>🖼️</span>, t.modeSymbol],
              ] as [CardMode, ReactNode, string][]
            ).map(([mode, icon, label]) => (
              <button
                key={mode}
                className={`mode-choice ${player.cardMode === mode ? 'active' : ''}`}
                aria-label={label}
                title={label}
                onClick={() => onChange({ cardMode: mode })}
              >
                {icon}
              </button>
            ))}
          </div>
          <small className="muted">{player.cardMode === 'TEXT' ? t.modeTextHelp : t.modeSymbolHelp}</small>
        </div>

        <div className="setting">
          <span>{t.level}</span>
          <div className="segmented">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} className={player.level === n ? 'active' : ''} onClick={() => onChange({ level: n })}>
                {n}
              </button>
            ))}
          </div>
          <LevelStairs level={player.level} t={t} />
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

        <div className="setting">
          <span>{t.sound}</span>
          <div className="segmented">
            <button className={player.soundEnabled ? 'active' : ''} onClick={() => onChange({ soundEnabled: true })}>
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
          <div className="segmented">
            {REWARD_OPTIONS.map((n) => (
              <button
                key={n}
                className={player.rewardEvery === n ? 'active' : ''}
                onClick={() => onChange({ rewardEvery: n })}
              >
                {n === 0 ? t.off : `${n} ${n === 1 ? t.word : t.words}`}
              </button>
            ))}
          </div>
        </div>

        {(rewardCount > 0 || player.correctSinceReward > 0) && (
          <button
            className="btn secondary small reset-rewards"
            onClick={() => confirmUpper(t.confirmResetRewards(player.name, rewardCount)) && onResetRewards()}
          >
            🗑️ {t.resetRewards} ({rewardCount})
          </button>
        )}

        <div className="setting">
          <span>{t.answerWith}</span>
          <div className="segmented">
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
                disabled={mode !== 'CLICK'}
                onClick={() => onChange({ inputMode: mode })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button className="btn primary" onClick={onClose}>
          {t.done}
        </button>
      </div>
    </div>
  )
}
