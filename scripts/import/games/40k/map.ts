import type { CatalogBundle, MapResult, Row } from '../../core/types.ts'
import type { Raw40k } from './download.ts'
import { parseLoadout } from './loadout.ts'

export const GAME_ID = '40k'

export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const orNull = (v: unknown) => (str(v) === '' ? null : str(v))

/** "09.07.2025 0:00:00" is not used as a timestamp; version is the export's Last_update value. */
function isoFromLastUpdate(version: string): string {
  return version.trim().replace(' ', 'T')
}

/** Maps the parsed Wahapedia export to catalog rows (see datasources/faction_and_unit_mappings.md). */
export function map40k(raw: Raw40k, version: string): MapResult {
  const errors: string[] = []
  const retrievedAt = isoFromLastUpdate(version)

  const games: Row[] = [{ id: GAME_ID, name: 'Warhammer 40,000' }]

  const sources: Row[] = raw.tables.Source.map((s) => ({
    id: `40k-source-${str(s.id)}`,
    game_id: GAME_ID,
    name: str(s.name),
    url: orNull(s.errata_link),
    version: orNull(s.version),
    retrieved_at: retrievedAt,
  }))
  const sourceIds = new Set(sources.map((s) => s.id as string))

  const factionNodes: Row[] = raw.tables.Factions.map((f) => ({
    id: `40k-faction-${str(f.id)}`,
    game_id: GAME_ID,
    parent_id: null,
    source_id: null,
    name: str(f.name),
    slug: slugify(str(f.name)),
    node_type: 'faction',
  }))
  const factionIds = new Set(factionNodes.map((f) => f.id as string))

  const units: Row[] = []
  const loadouts: Row[] = []
  const unitFactionNodes: Row[] = []
  const labels = new Map<string, Row>()
  const unitLabels = new Map<string, Row>()
  const loadedUnits = new Set<string>()

  const label = (type: string, name: string): string => {
    const slug = slugify(name)
    const id = `40k-label-${type}-${slug}`
    if (!labels.has(id)) labels.set(id, { id, game_id: GAME_ID, name, slug, label_type: type })
    return id
  }
  const link = (unitId: string, labelId: string, position: number | null) => {
    const key = `${unitId}/${labelId}`
    if (!unitLabels.has(key)) unitLabels.set(key, { unit_id: unitId, label_id: labelId, position })
  }

  const unitIdOf = (datasheetId: string) => `40k-unit-${datasheetId}`

  for (const d of raw.tables.Datasheets) {
    const dsId = str(d.id)
    const factionId = `40k-faction-${str(d.faction_id)}`
    const sourceId = str(d.source_id) === '' ? null : `40k-source-${str(d.source_id)}`
    if (!factionIds.has(factionId)) {
      errors.push(`Datasheet ${dsId} (${str(d.name)}): unknown faction ${str(d.faction_id)}`)
      continue
    }
    if (sourceId !== null && !sourceIds.has(sourceId)) {
      errors.push(`Datasheet ${dsId} (${str(d.name)}): unknown source ${str(d.source_id)}`)
      continue
    }
    const unitId = unitIdOf(dsId)
    const role = orNull(d.role)
    units.push({
      id: unitId,
      game_id: GAME_ID,
      source_id: sourceId,
      external_id: dsId,
      name: str(d.name),
      profile_type: role,
    })
    for (const [position, loadout] of parseLoadout(str(d.loadout)).entries()) {
      loadouts.push({
        id: `40k-loadout-${dsId}-${position}`,
        game_id: GAME_ID,
        unit_id: unitId,
        parent_id: null,
        name: loadout.name,
        kind: 'weapon',
        points: loadout.points,
      })
    }
    loadedUnits.add(unitId)
    unitFactionNodes.push({ unit_id: unitId, faction_node_id: factionId, relation_type: 'available_in' })
    if (role !== null) link(unitId, label('battlefield_role', role), null)
  }

  const positions = new Map<string, number>()
  for (const k of raw.tables.Datasheets_keywords) {
    const unitId = unitIdOf(str(k.datasheet_id))
    const name = str(k.keyword)
    if (name === '' || !loadedUnits.has(unitId)) continue
    const type = str(k.is_faction_keyword) === 'true' ? 'faction_keyword' : 'keyword'
    const labelId = label(type, name)
    if (unitLabels.has(`${unitId}/${labelId}`)) continue
    const pos = positions.get(unitId) ?? 0
    positions.set(unitId, pos + 1)
    link(unitId, labelId, pos)
  }

  const bundle: CatalogBundle = {
    gameId: GAME_ID,
    tables: {
      games,
      sources,
      faction_nodes: factionNodes,
      units,
      loadouts,
      labels: [...labels.values()],
      unit_faction_nodes: unitFactionNodes,
      unit_labels: [...unitLabels.values()],
    },
  }
  return { bundle, errors }
}
