export type Language = 'sv' | 'en'

/** Hur barnet svarar. Bara CLICK är implementerat i första versionen. */
export type InputMode = 'CLICK' | 'VOICE' | 'BOTH'

/** TEXT: kortet visar ordet, baksidan bilden. SYMBOL: kortet visar bilden och barnet skriver eller väljer ordet. */
export type CardMode = 'TEXT' | 'SYMBOL'

/** RANDOM: korten slumpas. SORTED: korten visas i bokstavsordning efter ordet. */
export type CardOrder = 'RANDOM' | 'SORTED'

/** Presentvärlden där barnets presenter placeras. */
export type RewardWorld = 'GARDEN' | 'SEA' | 'SPACE' | 'CASTLE' | 'JUNGLE'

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
  cardOrder: CardOrder
  /** Uppspelning: sekunder för framsidan respektive det vända kortet (1–30). */
  playFrontSeconds: number
  playBackSeconds: number
  rewardWorld: RewardWorld
  /** Kortets kategori visas uppe i vänstra hörnet på kortet (av/på med långt tryck där). */
  showCardCategory: boolean
}

export type PlayerUpdate = Partial<
  Pick<Player, 'name' | 'avatar' | 'language' | 'level' | 'soundEnabled' | 'inputMode' | 'rewardEvery' | 'categories' | 'cardMode' | 'cardOrder' | 'playFrontSeconds' | 'playBackSeconds' | 'rewardWorld' | 'showCardCategory'>
>

export interface Card {
  id: number
  /** Nivåerna kortet ingår i (ett kort kan ingå i flera). */
  levels: number[]
  language: Language
  word: string
  image: string
  /** Kategorikod, t.ex. ANIMALS (visas som symbol i kortets hörn). */
  category?: string | null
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
  /** Symbol (emoji) som visas i stället för namnet, t.ex. 🐾 för Djur. */
  icon: string
}

/** Kort så som administratören ser det. */
export interface AdminCard {
  id: number
  /** Nivåerna kortet ingår i, sorterade, t.ex. [1, 2, 3]. */
  levels: number[]
  category: string
  /** Bilden som visas: foto-URL om foto finns, annars emoji. */
  image: string
  /** Reservbild (emoji eller URL) när inget foto finns. */
  emoji: string
  hasPhoto: boolean
  words: Partial<Record<Language, string>>
  /** Satt för ett spelarkort (kategorin Speldeltagare); kortet ändras via spelarens namn och bild. */
  playerId: number | null
}

export interface CardInput {
  levels: number[]
  category: string
  image: string
  words: Partial<Record<Language, string>>
}

/** Kategorin med spelarkort, ett per barn; fylls automatiskt och tar inte emot vanliga kort. */
export const PLAYERS_CATEGORY = 'PLAYERS'
