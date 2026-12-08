export type Language = 'sv' | 'en'

/** Hur barnet svarar. Bara CLICK är implementerat i första versionen. */
export type InputMode = 'CLICK' | 'VOICE' | 'BOTH'

/** TEXT: kortet visar ordet, baksidan bilden. SYMBOL: kortet visar bilden och barnet skriver eller väljer ordet. */
export type CardMode = 'TEXT' | 'SYMBOL'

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
  /** Valda kategorikoder. Tom lista = alla kategorier. */
  categories: string[]
  cardMode: CardMode
}

export type PlayerUpdate = Partial<
  Pick<Player, 'name' | 'avatar' | 'language' | 'level' | 'soundEnabled' | 'inputMode' | 'rewardEvery' | 'categories' | 'cardMode'>
>

export interface Card {
  id: number
  level: number
  language: Language
  word: string
  image: string
}

/** Bild i TEXT-läge, ord i SYMBOL-läge. */
export interface HintOption {
  cardId: number
  image: string | null
  word: string | null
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

export interface Category {
  code: string
  name: string
}

/** Kort så som administratören ser det. */
export interface AdminCard {
  id: number
  level: number
  category: string
  /** Bilden som visas: foto-URL om foto finns, annars emoji. */
  image: string
  /** Reservbild (emoji eller URL) när inget foto finns. */
  emoji: string
  hasPhoto: boolean
  words: Partial<Record<Language, string>>
}

export interface CardInput {
  level: number
  category: string
  image: string
  words: Partial<Record<Language, string>>
}
