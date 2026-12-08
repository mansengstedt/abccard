import type { Texts } from '../i18n'
import type { CardMode, Category, InputMode, Language, Player, PlayerUpdate } from '../types'

const REWARD_OPTIONS = [0, 1, 3, 5, 10]

interface Props {
  t: Texts
  player: Player
  categories: Category[]
  onChange: (update: PlayerUpdate) => void
  onChangePicture: () => void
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

export function SettingsPanel({ t, player, categories, onChange, onChangePicture, onClose }: Props) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="panel settings" onClick={(e) => e.stopPropagation()}>
        <h2>{t.settings}</h2>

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
                ['TEXT', `🔤 ${t.modeText}`],
                ['SYMBOL', `🖼️ ${t.modeSymbol}`],
              ] as [CardMode, string][]
            ).map(([mode, label]) => (
              <button
                key={mode}
                className={player.cardMode === mode ? 'active' : ''}
                onClick={() => onChange({ cardMode: mode })}
              >
                {label}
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
                {c.name}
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
