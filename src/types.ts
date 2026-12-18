export type PaintingStatus =
  | 'SPRUE'
  | 'PRIMED'
  | 'BASE COAT'
  | 'PAINTED'
  | 'COMPLETED'

export type Miniature = {
  id: number
  name: string
  game: string
  faction: string
  status: PaintingStatus
  quantity: number
}

export type Game = {
  id: string
  name: string
}

export type Source = {
  id: string
  game_id: string
  name: string
  url: string | null
  version: string | null
  retrieved_at: string | null
}

export type FactionNode = {
  id: string
  game_id: string
  parent_id: string | null
  source_id: string | null
  name: string
  slug: string
  node_type: string
  alignment: string | null
}

export type Unit = {
  id: string
  game_id: string
  source_id: string | null
  external_id: string | null
  name: string
  profile_type: string | null
}

export type Label = {
  id: string
  game_id: string
  name: string
  slug: string
  label_type: string
}

export type Loadout = {
  id: string
  game_id: string
  unit_id: string
  parent_id: string | null
  name: string
  kind: string
  description: string | null
  points: number | null
  points_per_model: boolean
  is_default: boolean
  min_quantity: number | null
  max_quantity: number | null
  exclusive_group: string | null
}

export type UnitFactionNode = {
  unit_id: string
  faction_node_id: string
  relation_type: string
  category: string | null
  min_models: number | null
  max_models: number | null
  notes: string | null
}

export type UnitLabel = {
  unit_id: string
  label_id: string
  position: number | null
}

export type NodeLabel = {
  faction_node_id: string
  label_id: string
}

export type CatalogTable = {
  games: Game
  sources: Source
  faction_nodes: FactionNode
  units: Unit
  labels: Label
  loadouts: Loadout
  unit_faction_nodes: UnitFactionNode
  unit_labels: UnitLabel
  node_labels: NodeLabel
}

export type CatalogTableName = keyof CatalogTable

export type CatalogPage<T> = {
  data: T[]
  count: number | null
  limit: number
  offset: number
}
