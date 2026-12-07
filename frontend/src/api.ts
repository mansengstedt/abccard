import type { AnswerResult, Card, GameSettings, HintOption, Language, Player, PlayerUpdate, Reward } from './types'

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, init)
  if (!res.ok) {
    let message = res.statusText
    try {
      const body = await res.json()
      message = body.detail ?? body.title ?? message
    } catch {
      /* ingen JSON-kropp */
    }
    throw new ApiError(res.status, message)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const api = {
  settings: () => request<GameSettings>('/settings'),

  players: () => request<Player[]>('/players'),
  createPlayer: (name: string, avatar: string | null, photo: File | null) => {
    const form = new FormData()
    form.append('name', name)
    if (avatar) form.append('avatar', avatar)
    if (photo) form.append('photo', photo)
    return request<Player>('/players', { method: 'POST', body: form })
  },
  updatePlayer: (id: number, update: PlayerUpdate) => request<Player>(`/players/${id}`, json('PUT', update)),
  deletePlayer: (id: number) => request<void>(`/players/${id}`, { method: 'DELETE' }),
  photoUrl: (id: number) => `/api/players/${id}/photo`,
  rewards: (id: number, language: Language) => request<Reward[]>(`/players/${id}/rewards?language=${language}`),

  nextCard: (language: Language, level: number, excludeCardId?: number) => {
    const params = new URLSearchParams({ language, level: String(level) })
    if (excludeCardId != null) params.set('excludeCardId', String(excludeCardId))
    return request<Card>(`/game/next?${params}`)
  },
  hint: (cardId: number, language: Language) =>
    request<HintOption[]>(`/game/cards/${cardId}/hint?language=${language}`),
  answer: (body: {
    playerId: number
    cardId: number
    language: Language
    selectedCardId?: number
    spokenText?: string
  }) => request<AnswerResult>('/game/answer', json('POST', body)),
}
