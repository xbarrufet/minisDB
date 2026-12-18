import type { PostgrestError } from '@supabase/supabase-js'
import { supabase } from './supabase'
import type {
  CatalogPage,
  CatalogTable,
  CatalogTableName,
  FactionNode,
  Game,
  Label,
  Loadout,
  NodeLabel,
  Source,
  Unit,
  UnitFactionNode,
  UnitLabel,
} from '../types'

const DEFAULT_PAGE_SIZE = 50
const MAX_PAGE_SIZE = 250

export class CatalogApiError extends Error {
  readonly code: string
  readonly details?: string

  constructor(message: string, code: string, details?: string) {
    super(message)
    this.name = 'CatalogApiError'
    this.code = code
    this.details = details
  }
}

function getClient() {
  if (!supabase) {
    throw new CatalogApiError(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
      'not_configured',
    )
  }

  return supabase
}

function mapError(error: PostgrestError, operation: string): CatalogApiError {
  const code = error.code === '23505' ? 'duplicate' :
    error.code === '23503' ? 'foreign_key' :
      error.code === 'PGRST116' ? 'not_found' : 'database_error'

  return new CatalogApiError(`${operation} failed: ${error.message}`, code, error.details)
}

function pageSize(limit?: number) {
  return Math.min(Math.max(limit ?? DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE)
}

async function listTable<T extends CatalogTableName>(
  table: T,
  options: { limit?: number; offset?: number; gameId?: string } = {},
): Promise<CatalogPage<CatalogTable[T]>> {
  const client = getClient()
  const limit = pageSize(options.limit)
  const offset = Math.max(options.offset ?? 0, 0)
  let query = client.from(table).select('*', { count: 'exact' }).order('id').range(offset, offset + limit - 1)

  if (options.gameId && table !== 'unit_labels' && table !== 'node_labels' && table !== 'unit_faction_nodes') {
    query = query.eq('game_id', options.gameId)
  }

  const { data, count, error } = await query
  if (error) throw mapError(error, `List ${table}`)

  return { data: (data ?? []) as CatalogTable[T][], count, limit, offset }
}

export const listGames = (options?: { limit?: number; offset?: number }) => listTable('games', options)
export const listSources = (options?: { limit?: number; offset?: number; gameId?: string }) => listTable('sources', options)
export const listFactionNodes = (options?: { limit?: number; offset?: number; gameId?: string }) => listTable('faction_nodes', options)
export const listUnits = (options?: { limit?: number; offset?: number; gameId?: string }) => listTable('units', options)
export const listLabels = (options?: { limit?: number; offset?: number; gameId?: string }) => listTable('labels', options)
export const listLoadouts = (options?: { limit?: number; offset?: number; gameId?: string }) => listTable('loadouts', options)
export const listUnitFactionNodes = (options?: { limit?: number; offset?: number }) => listTable('unit_faction_nodes', options)
export const listUnitLabels = (options?: { limit?: number; offset?: number }) => listTable('unit_labels', options)
export const listNodeLabels = (options?: { limit?: number; offset?: number }) => listTable('node_labels', options)

export async function getUnitDetails(unitId: string): Promise<Unit | null> {
  const client = getClient()
  const { data, error } = await client
    .from('units')
    .select('*, unit_labels(position, label:labels(*)), unit_faction_nodes(relation_type, category, min_models, max_models, notes, faction_node:faction_nodes(*)), loadouts!loadouts_game_id_unit_id_fkey(*)')
    .eq('id', unitId)
    .maybeSingle()

  if (error) throw mapError(error, 'Get unit details')
  return data as Unit | null
}

export async function createCatalogRecord<T extends CatalogTableName>(
  table: T,
  record: Partial<CatalogTable[T]>,
): Promise<CatalogTable[T]> {
  const client = getClient()
  const { data, error } = await client.from(table).insert(record as never).select().single()
  if (error) throw mapError(error, `Create ${table}`)
  return data as CatalogTable[T]
}

export async function updateCatalogRecord<T extends CatalogTableName>(
  table: T,
  id: string,
  changes: Partial<CatalogTable[T]>,
): Promise<CatalogTable[T]> {
  const client = getClient()
  const { data, error } = await client.from(table).update(changes as never).eq('id', id).select().single()
  if (error) throw mapError(error, `Update ${table}`)
  return data as CatalogTable[T]
}

export async function deleteCatalogRecord<T extends CatalogTableName>(table: T, id: string) {
  const client = getClient()
  const { error } = await client.from(table).delete().eq('id', id)
  if (error) throw mapError(error, `Delete ${table}`)
}

export type CatalogRecord = Game | Source | FactionNode | Unit | Label | Loadout | UnitFactionNode | UnitLabel | NodeLabel
