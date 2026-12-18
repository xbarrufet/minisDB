import type { Row } from '../../core/types.ts'
import { parseWahapediaCsv } from './csv.ts'

export const BASE_URL = 'https://wahapedia.ru/wh40k11ed'

/** Required columns per file; a missing column aborts the import before any write. */
export const REQUIRED_COLUMNS = {
  Factions: ['id', 'name', 'link'],
  Source: ['id', 'name', 'type', 'edition', 'version', 'errata_date', 'errata_link'],
  Datasheets: ['id', 'name', 'faction_id', 'source_id', 'role', 'loadout'],
  Datasheets_keywords: ['datasheet_id', 'keyword', 'model', 'is_faction_keyword'],
} as const

export type FileName = keyof typeof REQUIRED_COLUMNS

export interface Raw40k {
  tables: Record<FileName, Row[]>
}

type Fetcher = (url: string) => Promise<string>

const defaultFetch: Fetcher = async (url) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'minisdb-importer' } })
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
  return res.text()
}

export function validateHeader(file: string, header: string[], required: readonly string[]) {
  const missing = required.filter((c) => !header.includes(c))
  if (missing.length > 0) throw new Error(`${file}.csv: missing columns ${missing.join(', ')}`)
}

export async function fetchVersion(fetcher: Fetcher = defaultFetch): Promise<string> {
  const { header, rows } = parseWahapediaCsv(await fetcher(`${BASE_URL}/Last_update.csv`), 'Last_update')
  validateHeader('Last_update', header, ['last_update'])
  const value = rows[0]?.last_update
  if (typeof value !== 'string' || value === '') throw new Error('Last_update.csv: no value')
  return value
}

export async function downloadAll(fetcher: Fetcher = defaultFetch): Promise<Raw40k> {
  const names = Object.keys(REQUIRED_COLUMNS) as FileName[]
  const parsed = await Promise.all(
    names.map(async (name) => {
      let text: string
      try {
        text = await fetcher(`${BASE_URL}/${name}.csv`)
      } catch (err) {
        throw new Error(`Download failed for ${name}.csv: ${(err as Error).message}`)
      }
      const { header, rows } = parseWahapediaCsv(text, name)
      validateHeader(name, header, REQUIRED_COLUMNS[name])
      return [name, rows] as const
    }),
  )
  return { tables: Object.fromEntries(parsed) as Record<FileName, Row[]> }
}
