import type {
  AdminCard,
  AnswerResult,
  Card,
  CardInput,
  CardMode,
  CardOrder,
  Category,
  GameSettings,
  HintOption,
  Language,
  Player,
  PlayerUpdate,
  Reward,
} from './types'
import { shrinkImage } from './imageResize'

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** CSRF-token som Spring Security lägger i cookien XSRF-TOKEN. */
function csrfToken(): string | undefined {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : undefined
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  // Gratisplanen hos ngrok svarar annars på GET-anrop från webbläsaren med en varningssida (ERR_NGROK_6024) i stället
  // för JSON. Värdet spelar ingen roll, och headern skadar inte utan ngrok. Gäller bara fetch: <img> (foton) och
  // själva sidan behöver att man tryckt "Visit Site" en gång (se README, "Spela via ngrok").
  headers.set('ngrok-skip-browser-warning', '1')
  if (method !== 'GET' && method !== 'HEAD') {
    const token = csrfToken()
    if (token) headers.set('X-XSRF-TOKEN', token)
  }
  const res = await fetch(`/api${path}`, { ...init, headers, credentials: 'same-origin' })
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
  if (res.status === 204) return null as T
  return res.json() as Promise<T>
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const api = {
  settings: () => request<GameSettings>('/settings'),

  /** Inloggad administratör eller null. Sätter även CSRF-cookien. */
  me: () => request<Player | null>('/auth/me'),
  login: (playerId: number, password: string) =>
    request<Player>('/auth/login', json('POST', { playerId, password })),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>('/auth/password', json('PUT', { currentPassword, newPassword })),

  players: () => request<Player[]>('/players'),
  createPlayer: async (name: string, avatar: string | null, photo: File | null) => {
    const form = new FormData()
    form.append('name', name)
    if (avatar) form.append('avatar', avatar)
    if (photo) form.append('photo', await shrinkImage(photo))
    return request<Player>('/players', { method: 'POST', body: form })
  },
  updatePlayer: (id: number, update: PlayerUpdate) => request<Player>(`/players/${id}`, json('PUT', update)),
  deletePlayer: (id: number) => request<void>(`/players/${id}`, { method: 'DELETE' }),
  updatePhoto: async (id: number, photo: File) => {
    const form = new FormData()
    form.append('photo', await shrinkImage(photo))
    return request<Player>(`/players/${id}/photo`, { method: 'PUT', body: form })
  },
  deletePhoto: (id: number) => request<Player>(`/players/${id}/photo`, { method: 'DELETE' }),
  photoUrl: (id: number) => `/api/players/${id}/photo`,
  rewards: (id: number, language: Language) => request<Reward[]>(`/players/${id}/rewards?language=${language}`),
  resetRewards: (id: number) => request<Player>(`/players/${id}/rewards`, { method: 'DELETE' }),

  categories: (language: Language) => request<Category[]>(`/categories?language=${language}`),
  /** Antal kort per kategorikod för språk och nivå; kategorier utan kort saknas. */
  cardCounts: (language: Language, level: number) =>
    request<Record<string, number>>(`/game/counts?language=${language}&level=${level}`),

  /**
   * Nästa kort. shownCounts (kort-id → antal visningar i sessionen) gör att ofta visade kort får
   * mindre chans att väljas igen.
   */
  nextCard: (
    language: Language,
    level: number,
    excludeCardId?: number,
    categories: string[] = [],
    shownCounts: Record<number, number> = {},
    order: CardOrder = 'RANDOM',
    /** Spelaren som spelar: dess eget namnkort kommer upp oftare. */
    playerId?: number,
  ) => request<Card>('/game/next', json('POST', { language, level, excludeCardId, categories, shownCounts, order, playerId })),
  hint: (cardId: number, language: Language, mode: CardMode) =>
    request<HintOption[]>(`/game/cards/${cardId}/hint?language=${language}&mode=${mode}`),
  answer: (body: {
    playerId: number
    cardId: number
    language: Language
    selectedCardId?: number
    spokenText?: string
    /** Taligenkänningens alternativa tolkningar; rätt om något av dem matchar kortets ord. */
    spokenAlternatives?: string[]
    typedText?: string
    /** Kortet är redan besvarat rätt (man har gått tillbaka); ger ingen stjärna eller present. */
    repeat?: boolean
  }) => request<AnswerResult>('/game/answer', json('POST', body)),

  // Kortadministration (ändringar kräver inloggad administratör)
  cards: () => request<AdminCard[]>('/cards'),
  createCard: async (card: CardInput) => (await request<AdminCard[]>('/cards', json('POST', [card])))[0],
  updateCard: (id: number, card: Partial<CardInput>) => request<AdminCard>(`/cards/${id}`, json('PUT', card)),
  deleteCard: (id: number) => request<void>(`/cards/${id}`, { method: 'DELETE' }),
  setCardPhoto: async (id: number, photo: File) => {
    const form = new FormData()
    form.append('photo', await shrinkImage(photo))
    return request<AdminCard>(`/cards/${id}/photo`, { method: 'PUT', body: form })
  },
  deleteCardPhoto: (id: number) => request<AdminCard>(`/cards/${id}/photo`, { method: 'DELETE' }),
}
