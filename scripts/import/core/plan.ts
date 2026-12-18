import { hashRow, recordKey } from './hash.ts'
import { TABLE_ORDER, type CatalogBundle, type Row, type TableName } from './types.ts'

export interface PlannedRow {
  key: string
  hash: string
  row: Row
}

export interface TablePlan {
  insert: PlannedRow[]
  update: PlannedRow[]
  unchanged: number
}

export type Plan = Record<TableName, TablePlan>
/** Stored hashes per table, keyed by record key. */
export type ExistingHashes = Partial<Record<TableName, Map<string, string>>>

/** Pure: compares a bundle with the stored hashes. */
export function buildPlan(bundle: CatalogBundle, existing: ExistingHashes): Plan {
  const plan = {} as Plan
  for (const table of TABLE_ORDER) {
    const tp: TablePlan = { insert: [], update: [], unchanged: 0 }
    const known = existing[table]
    const seen = new Set<string>()
    for (const row of bundle.tables[table] ?? []) {
      const key = recordKey(table, row)
      if (seen.has(key)) throw new Error(`${table}: duplicate record ${key} in bundle`)
      seen.add(key)
      const hash = hashRow(row)
      const stored = known?.get(key)
      if (stored === undefined) tp.insert.push({ key, hash, row })
      else if (stored !== hash) tp.update.push({ key, hash, row })
      else tp.unchanged++
    }
    plan[table] = tp
  }
  return plan
}
