import { defineAdapter } from '../../core/types.ts'
import { downloadAll, fetchVersion } from './download.ts'
import { GAME_ID, map40k } from './map.ts'

export const adapter40k = defineAdapter({
  id: GAME_ID,
  fetchVersion: () => fetchVersion(),
  download: () => downloadAll(),
  map: map40k,
})
