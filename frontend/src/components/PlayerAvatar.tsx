import { api } from '../api'
import type { Player } from '../types'

export function PlayerAvatar({ player, size = 120, version = 0 }: { player: Player; size?: number; version?: number }) {
  const style = { width: size, height: size, fontSize: size * 0.6 }
  return player.hasPhoto ? (
    <img className="avatar" style={style} src={`${api.photoUrl(player.id)}?v=${version}`} alt={player.name} />
  ) : (
    <span className="avatar avatar-emoji" style={style} role="img" aria-label={player.name}>
      {player.avatar ?? '🙂'}
    </span>
  )
}
