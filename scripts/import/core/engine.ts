import { buildPlan, type ExistingHashes, type Plan, type PlannedRow } from './plan.ts'
import { TABLE_ORDER, type CatalogBundle, type MapResult, type Row, type TableName } from './types.ts'

export const BATCH_SIZE = 500

export interface TableCounts {
  inserted: number
  updated: number
  unchanged: number
  failed: number
}

export interface RunCounts {
  tables: Partial<Record<TableName, TableCounts>>
  mappingErrors: string[]
}

export interface RunOptions {
  force: boolean
  dryRun: boolean
}

/** Persistence used by the engine; implemented for Supabase and in memory for tests. */
export interface CatalogStore {
  lastSuccessfulVersion(gameId: string): Promise<string | null>
  loadHashes(gameId: string): Promise<ExistingHashes>
  upsertRows(table: TableName, rows: Row[]): Promise<void>
  saveHashes(gameId: string, table: TableName, rows: { key: string; hash: string }[]): Promise<void>
  startRun(gameId: string, version: string): Promise<number>
  finishRun(runId: number, status: 'success' | 'failed', counts: RunCounts): Promise<void>
}

export type SyncOutcome =
  | { kind: 'unchanged-source'; version: string }
  | { kind: 'done'; dryRun: boolean; counts: RunCounts; status: 'success' | 'failed' }

/** Decide, before downloading, whether the source version already imported lets us skip. */
export async function shouldSkip(
  store: CatalogStore,
  gameId: string,
  version: string,
  opts: RunOptions,
): Promise<boolean> {
  if (opts.force) return false
  return (await store.lastSuccessfulVersion(gameId)) === version
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}

export function planCounts(plan: Plan): RunCounts['tables'] {
  const tables: RunCounts['tables'] = {}
  for (const table of TABLE_ORDER) {
    const p = plan[table]
    tables[table] = {
      inserted: p.insert.length,
      updated: p.update.length,
      unchanged: p.unchanged,
      failed: 0,
    }
  }
  return tables
}

/** Game-agnostic: synchronizes any CatalogBundle with the store. */
export async function syncBundle(
  store: CatalogStore,
  result: MapResult,
  version: string,
  opts: RunOptions,
): Promise<SyncOutcome> {
  const { bundle, errors } = result
  const existing = await store.loadHashes(bundle.gameId)
  const plan = buildPlan(bundle, existing)
  const counts: RunCounts = { tables: planCounts(plan), mappingErrors: errors.slice(0, 50) }

  if (opts.dryRun) return { kind: 'done', dryRun: true, counts, status: 'success' }

  const runId = await store.startRun(bundle.gameId, version)
  try {
    for (const table of TABLE_ORDER) {
      const changed: PlannedRow[] = [...plan[table].insert, ...plan[table].update]
      for (const batch of chunk(changed, BATCH_SIZE)) {
        try {
          await store.upsertRows(table, batch.map((p) => p.row))
        } catch (err) {
          counts.tables[table]!.failed += batch.length
          throw err
        }
        await store.saveHashes(bundle.gameId, table, batch.map(({ key, hash }) => ({ key, hash })))
      }
    }
  } catch (err) {
    await store.finishRun(runId, 'failed', counts)
    throw err
  }
  await store.finishRun(runId, 'success', counts)
  return { kind: 'done', dryRun: false, counts, status: 'success' }
}

export type { CatalogBundle }
