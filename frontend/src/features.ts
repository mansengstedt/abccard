/**
 * Funktioner som kan slås av och på utan att koden tas bort. Sätt till true för att återuppta en funktion.
 */
export const FEATURES = {
  /**
   * Guide första gången ett barn spelar: en bubbla med text och uppläsning som visar steg för steg vad man kan göra,
   * och knappen "Visa guiden igen" i inställningarna. Avstängd: fungerade inte för små barn i praktiken.
   * Påminnelserna när barnet är stilla (IDLE_MS i Game.tsx) påverkas inte.
   */
  firstTimeGuide: false,
} as const
