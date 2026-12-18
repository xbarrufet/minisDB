import { createHash } from 'node:crypto'
import { PRIMARY_KEYS, type Row, type TableName } from './types.ts'

function stable(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value ?? null)
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`
  const obj = value as Record<string, unknown>
  return `{${Object.keys(obj)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${stable(obj[k])}`)
    .join(',')}}`
}

/** SHA-256 of the row with sorted keys and trimmed strings. */
export function hashRow(row: Row): string {
  const normalized: Row = {}
  for (const [k, v] of Object.entries(row)) {
    normalized[k] = typeof v === 'string' ? v.trim() : v
  }
  return createHash('sha256').update(stable(normalized)).digest('hex')
}

/** Record identity within a table: primary-key values joined with "/". */
export function recordKey(table: TableName, row: Row): string {
  return PRIMARY_KEYS[table]
    .map((col) => {
      const v = row[col]
      if (v === null || v === undefined) throw new Error(`${table}: missing key column ${col}`)
      return String(v)
    })
    .join('/')
}
