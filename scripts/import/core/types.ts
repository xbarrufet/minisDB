export type Value = string | number | boolean | null;
export type Row = Record<string, Value>;

/** Catalog tables an importer may write, in foreign-key dependency order. */
export const TABLE_ORDER = [
  'games',
  'sources',
  'faction_nodes',
  'units',
  'labels',
  'loadouts',
  'unit_faction_nodes',
  'unit_labels',
  'node_labels',
] as const

export type TableName = (typeof TABLE_ORDER)[number]

/** Primary-key columns per catalog table; used as the record identity for change detection. */
export const PRIMARY_KEYS: Record<TableName, readonly string[]> = {
  games: ['id'],
  sources: ['id'],
  faction_nodes: ['id'],
  units: ['id'],
  labels: ['id'],
  loadouts: ['id'],
  unit_faction_nodes: ['unit_id', 'faction_node_id'],
  unit_labels: ['unit_id', 'label_id'],
  node_labels: ['faction_node_id', 'label_id'],
}

/**
 * Intermediate format between a game adapter and the sync engine:
 * rows shaped like the catalog tables, with deterministic ids already assigned.
 */
export interface CatalogBundle {
  gameId: string
  tables: Partial<Record<TableName, Row[]>>
}

export interface MapResult {
  bundle: CatalogBundle
  /** Source records that were skipped (e.g. unknown references). */
  errors: string[]
}

export interface GameAdapter<Raw = unknown> {
  id: string
  /** Cheap check of the source version, used to skip unchanged sources. */
  fetchVersion(): Promise<string>
  /** Step 1: download and parse the source. */
  download(): Promise<Raw>
  /** Map the parsed source to catalog rows. */
  map(raw: Raw, version: string): MapResult
}

export function defineAdapter<Raw>(adapter: GameAdapter<Raw>): GameAdapter {
  return adapter as GameAdapter
}
