import { describe, expect, it } from 'vitest'
import { shouldSkip, syncBundle, type CatalogStore, type RunCounts } from './engine.ts'
import { hashRow } from './hash.ts'
import { buildPlan, type ExistingHashes } from './plan.ts'
import { PRIMARY_KEYS, type CatalogBundle, type MapResult, type Row, type TableName } from './types.ts'

/** A fictional non-40K game, to prove the engine is game-agnostic. */
const bundle = (unitName = 'Hero'): MapResult => ({
  errors: [],
  bundle: {
    gameId: 'toy',
    tables: {
      games: [{ id: 'toy', name: 'Toy Game' }],
      units: [
        { id: 'toy-u1', game_id: 'toy', name: unitName },
        { id: 'toy-u2', game_id: 'toy', name: 'Sidekick' },
      ],
      labels: [{ id: 'toy-l1', game_id: 'toy', name: 'Jedi', slug: 'jedi', label_type: 'keyword' }],
      unit_labels: [{ unit_id: 'toy-u1', label_id: 'toy-l1', position: 0 }],
    },
  },
})

function memoryStore() {
  const rows = new Map<string, Row>()
  const hashes: ExistingHashes = {}
  const runs: { version: string; status: string; counts?: RunCounts }[] = []
  const writes: string[] = []
  const store: CatalogStore = {
    async lastSuccessfulVersion() {
      return [...runs].reverse().find((r) => r.status === 'success')?.version ?? null
    },
    async loadHashes() {
      return hashes
    },
    async upsertRows(table, batch) {
      for (const r of batch) {
        const key = PRIMARY_KEYS[table].map((c) => r[c]).join('/')
        rows.set(`${table}:${key}`, r)
        writes.push(`${table}:${key}`)
      }
    },
    async saveHashes(_g, table: TableName, batch) {
      const m = (hashes[table] ??= new Map())
      for (const b of batch) m.set(b.key, b.hash)
    },
    async startRun(_g, version) {
      runs.push({ version, status: 'running' })
      return runs.length - 1
    },
    async finishRun(id, status, counts) {
      runs[id] = { ...runs[id], status, counts }
    },
  }
  return { store, rows, runs, writes }
}

describe('buildPlan', () => {
  it('classifies insert, update and unchanged records', () => {
    const b = bundle().bundle
    const existing: ExistingHashes = {
      units: new Map([
        ['toy-u1', hashRow(b.tables.units![0])],
        ['toy-u2', 'stale'],
      ]),
    }
    const plan = buildPlan(b, existing)
    expect(plan.units.unchanged).toBe(1)
    expect(plan.units.update.map((p) => p.key)).toEqual(['toy-u2'])
    expect(plan.labels.insert).toHaveLength(1)
    expect(plan.unit_labels.insert[0].key).toBe('toy-u1/toy-l1')
  })

  it('rejects duplicate records within a bundle', () => {
    const b: CatalogBundle = { gameId: 'toy', tables: { units: [{ id: 'a' }, { id: 'a' }] } }
    expect(() => buildPlan(b, {})).toThrow(/duplicate/)
  })

  it('hash ignores key order and surrounding whitespace', () => {
    expect(hashRow({ a: ' x ', b: 1 })).toBe(hashRow({ b: 1, a: 'x' }))
  })
})

describe('syncBundle', () => {
  const live = { force: false, dryRun: false }

  it('second run with the same data inserts and updates nothing', async () => {
    const { store, writes } = memoryStore()
    const first = await syncBundle(store, bundle(), 'v1', live)
    expect(first.kind === 'done' && first.counts.tables.units).toMatchObject({ inserted: 2, updated: 0 })
    const before = writes.length
    const second = await syncBundle(store, bundle(), 'v1', { ...live, force: true })
    expect(second.kind === 'done' && second.counts.tables.units).toMatchObject({ inserted: 0, updated: 0, unchanged: 2 })
    expect(writes.length).toBe(before)
  })

  it('updates only the changed record', async () => {
    const { store, writes } = memoryStore()
    await syncBundle(store, bundle(), 'v1', live)
    writes.length = 0
    await syncBundle(store, bundle('Hero v2'), 'v2', live)
    expect(writes).toEqual(['units:toy-u1'])
  })

  it('dry run writes nothing', async () => {
    const { store, writes, runs } = memoryStore()
    const out = await syncBundle(store, bundle(), 'v1', { force: false, dryRun: true })
    expect(out.kind === 'done' && out.counts.tables.units?.inserted).toBe(2)
    expect(writes).toEqual([])
    expect(runs).toEqual([])
  })

  it('writes parents before children and records the run', async () => {
    const { store, writes, runs } = memoryStore()
    await syncBundle(store, bundle(), 'v1', live)
    expect(writes.indexOf('games:toy')).toBeLessThan(writes.indexOf('units:toy-u1'))
    expect(writes.indexOf('units:toy-u1')).toBeLessThan(writes.indexOf('unit_labels:toy-u1/toy-l1'))
    expect(runs[0].status).toBe('success')
  })

  it('marks the run failed and keeps hashes of failed batches unsaved', async () => {
    const { store, runs } = memoryStore()
    const failing: CatalogStore = {
      ...store,
      upsertRows: async (t, r) => {
        if (t === 'units') throw new Error('boom')
        return store.upsertRows(t, r)
      },
    }
    await expect(syncBundle(failing, bundle(), 'v1', live)).rejects.toThrow('boom')
    expect(runs[0].status).toBe('failed')
    expect(runs[0].counts?.tables.units?.failed).toBe(2)
    expect(await store.lastSuccessfulVersion('toy')).toBeNull()
  })
})

describe('shouldSkip', () => {
  it('skips only when the version matches the last success and not forced', async () => {
    const { store } = memoryStore()
    await syncBundle(store, bundle(), 'v1', { force: false, dryRun: false })
    expect(await shouldSkip(store, 'toy', 'v1', { force: false, dryRun: false })).toBe(true)
    expect(await shouldSkip(store, 'toy', 'v2', { force: false, dryRun: false })).toBe(false)
    expect(await shouldSkip(store, 'toy', 'v1', { force: true, dryRun: false })).toBe(false)
  })
})
