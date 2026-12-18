import type { GameAdapter } from './core/types.ts'
import { adapter40k } from './games/40k/index.ts'

export const ADAPTERS: Record<string, GameAdapter> = {
  [adapter40k.id]: adapter40k,
}
