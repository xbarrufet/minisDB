import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { CatalogStore, RunCounts } from './engine.ts'
import type { ExistingHashes } from './plan.ts'
import { PRIMARY_KEYS, TABLE_ORDER, type Row, type TableName } from './types.ts'

const PAGE = 1000

export function createSupabaseStore(url: string, serviceRoleKey: string): CatalogStore {
  const db: SupabaseClient = createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  })

  return {
    async lastSuccessfulVersion(gameId) {
      const { data, error } = await db
        .from('import_runs')
        .select('source_version')
        .eq('game_id', gameId)
        .eq('status', 'success')
        .order('started_at', { ascending: false })
        .limit(1)
      if (error) throw new Error(`import_runs: ${error.message}`)
      return data?.[0]?.source_version ?? null
    },

    async loadHashes(gameId) {
      const out: ExistingHashes = {}
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await db
          .from('import_records')
          .select('entity, external_id, content_hash')
          .eq('game_id', gameId)
          .order('entity')
          .order('external_id')
          .range(from, from + PAGE - 1)
        if (error) throw new Error(`import_records: ${error.message}`)
        for (const r of data ?? []) {
          const table = r.entity as TableName
          if (!TABLE_ORDER.includes(table)) continue
          let map = out[table]
          if (!map) out[table] = map = new Map()
          map.set(r.external_id, r.content_hash)
        }
        if (!data || data.length < PAGE) break
      }
      return out
    },

    async upsertRows(table, rows: Row[]) {
      const { error } = await db
        .from(table)
        .upsert(rows, { onConflict: PRIMARY_KEYS[table].join(',') })
      if (error) throw new Error(`${table}: ${error.message}`)
    },

    async saveHashes(gameId, table, rows) {
      const { error } = await db.from('import_records').upsert(
        rows.map((r) => ({
          game_id: gameId,
          entity: table,
          external_id: r.key,
          content_hash: r.hash,
          updated_at: new Date().toISOString(),
        })),
        { onConflict: 'game_id,entity,external_id' },
      )
      if (error) throw new Error(`import_records: ${error.message}`)
    },

    async startRun(gameId, version) {
      const { data, error } = await db
        .from('import_runs')
        .insert({ game_id: gameId, source_version: version })
        .select('id')
        .single()
      if (error) throw new Error(`import_runs: ${error.message}`)
      return data.id as number
    },

    async finishRun(runId, status, counts: RunCounts) {
      const { error } = await db
        .from('import_runs')
        .update({ status, counts, finished_at: new Date().toISOString() })
        .eq('id', runId)
      if (error) throw new Error(`import_runs: ${error.message}`)
    },
  }
}
