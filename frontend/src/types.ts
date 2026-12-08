export type Language = 'sv' | 'en'

/** Hur barnet svarar. Bara CLICK är implementerat i första versionen. */
export type InputMode = 'CLICK' | 'VOICE' | 'BOTH'

export interface Player {
  id: number
  name: string
  avatar: string | null
  hasPhoto: boolean
  language: Language
  level: number
  soundEnabled: boolean
  inputMode: InputMode
  rewardEvery: number
  correctSinceReward: number
  /** Administratör: loggar in med lösenord, kan ta bort användare och kan även spela. */
  admin: boolean
}

export type PlayerUpdate = Partial<
  Pick<Player, 'name' | 'avatar' | 'language' | 'level' | 'soundEnabled' | 'inputMode' | 'rewardEvery'>
>

export interface Card {
  id: number
  level: number
  language: Language
  word: string
  image: string
}

export interface HintOption {
  cardId: number
  image: string
}

export interface Reward {
  id: number
  image: string
  name: string
  earnedAt: string
}

export interface AnswerResult {
  correct: boolean
  correctSinceReward: number
  rewardEvery: number
  reward: Reward | null
}

export interface GameSettings {
  hintImageCount: number
  speechMaxDistance: number
  defaultRewardEvery: number
  maxPlayers: number
}
