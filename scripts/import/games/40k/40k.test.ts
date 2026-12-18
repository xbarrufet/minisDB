import { describe, expect, it } from 'vitest'
import { parseWahapediaCsv } from './csv.ts'
import { downloadAll } from './download.ts'
import { parseLoadout } from './loadout.ts'
import { map40k } from './map.ts'

const FILES: Record<string, string> = {
  Factions: '﻿id|name|link|\nAC|Adeptus Custodes|https://x/ac|\nSM|Space Marines|https://x/sm|\n',
  Source:
    '﻿id|name|type|edition|version|errata_date|errata_link|\n000000397|Index|Index|11|1.0|09.07.2025 0:00:00|https://x/e.pdf|\n',
  Datasheets:
    '﻿id|name|faction_id|source_id|legend|role|loadout|transport|virtual|is_support|leader_head|leader_footer|damaged_w|damaged_description|link|\n' +
    '000000883|Venerable Contemptor Dreadnought|AC|000000397|<a href="x">legend</a>|Walker|<ul><li>Multi-melta 10 pts</li><li>Power fist</li><li>Multi-melta 15 pts</li></ul>||false|false|||||https://x|\n' +
    '000000884|Orphan|ZZ|000000397||Character|||false|false|||||https://x|\n' +
    '000000885|Bad Source|SM|999||Character|||false|false|||||https://x|\n' +
    '000000886|Captain|SM||| |||false|false|||||https://x|\n',
  Datasheets_keywords:
    '﻿datasheet_id|keyword|model|is_faction_keyword|\n' +
    '000000883|Vehicle||false|\n000000883|Walker||false|\n000000883|Imperium||true|\n000000883|Vehicle||false|\n' +
    '000000884|Infantry||false|\n',
}
const fetcher = async (url: string) => {
  const name = url.split('/').pop()!.replace('.csv', '')
  if (!(name in FILES)) throw new Error('HTTP 404')
  return FILES[name]
}

describe('parseWahapediaCsv', () => {
  it('handles BOM, trailing delimiter, literal quotes and text ids', () => {
    const { header, rows } = parseWahapediaCsv('﻿id|text|\n000000001|<a href="x">hi</a>|\n', 'T')
    expect(header).toEqual(['id', 'text'])
    expect(rows).toEqual([{ id: '000000001', text: '<a href="x">hi</a>' }])
  })

  it('rejects rows with a wrong column count', () => {
    expect(() => parseWahapediaCsv('a|b|\n1|\n', 'T')).toThrow(/line 2/)
  })
})

describe('downloadAll', () => {
  it('parses all required files', async () => {
    const raw = await downloadAll(fetcher)
    expect(raw.tables.Factions).toHaveLength(2)
  })

  it('aborts on a malformed header', async () => {
    const bad = async (u: string) => (u.includes('Factions') ? 'id|title|\nAC|x|\n' : fetcher(u))
    await expect(downloadAll(bad)).rejects.toThrow(/Factions.csv: missing columns name, link/)
  })

  it('reports the failing file when a download fails', async () => {
    const down = async (u: string) => {
      if (u.includes('Source')) throw new Error('HTTP 503')
      return fetcher(u)
    }
    await expect(downloadAll(down)).rejects.toThrow(/Source.csv: HTTP 503/)
  })

  it('requires the loadout column', async () => {
    const bad = async (u: string) =>
      u.includes('Datasheets')
        ? 'id|name|faction_id|source_id|role|\n1|Unit|AC|000000397|Walker|\n'
        : fetcher(u)
    await expect(downloadAll(bad)).rejects.toThrow(/Datasheets\.csv: missing columns loadout/)
  })
})

describe('parseLoadout', () => {
  it('splits HTML entries, strips tags, decodes entities and extracts costs', () => {
    expect(parseLoadout('<li>This model is equipped with: Multi-melta 10 pts</li><li>Power &amp; Fist</li>')).toEqual([
      { name: 'Multi-melta', points: 10 },
      { name: 'Power & Fist', points: 0 },
    ])
  })
})

describe('map40k', () => {
  it('maps datasheets with classification and skips unknown references', async () => {
    const { bundle, errors } = map40k(await downloadAll(fetcher), '2026-12-15 11:53:37')
    const t = bundle.tables
    expect(t.games).toEqual([{ id: '40k', name: 'Warhammer 40,000' }])
    expect(t.faction_nodes!.every((f) => f.parent_id === null && f.node_type === 'faction')).toBe(true)
    expect(t.units!.map((u) => u.id)).toEqual(['40k-unit-000000883', '40k-unit-000000886'])
    expect(t.units![0]).toMatchObject({ external_id: '000000883', profile_type: 'Walker', source_id: '40k-source-000000397' })
    expect(t.loadouts).toEqual([
      {
        id: '40k-loadout-000000883-0',
        game_id: '40k',
        unit_id: '40k-unit-000000883',
        parent_id: null,
        name: 'Multi-melta',
        kind: 'weapon',
        points: 10,
      },
      {
        id: '40k-loadout-000000883-1',
        game_id: '40k',
        unit_id: '40k-unit-000000883',
        parent_id: null,
        name: 'Power fist',
        kind: 'weapon',
        points: 0,
      },
      {
        id: '40k-loadout-000000883-2',
        game_id: '40k',
        unit_id: '40k-unit-000000883',
        parent_id: null,
        name: 'Multi-melta',
        kind: 'weapon',
        points: 15,
      },
    ])
    expect(t.unit_faction_nodes).toContainEqual({
      unit_id: '40k-unit-000000883',
      faction_node_id: '40k-faction-AC',
      relation_type: 'available_in',
    })
    const labelTypes = (t.labels ?? []).map((l) => `${l.label_type}:${l.name}`).sort()
    expect(labelTypes).toEqual([
      'battlefield_role:Walker',
      'faction_keyword:Imperium',
      'keyword:Vehicle',
      'keyword:Walker',
    ])
    const links = (t.unit_labels ?? []).filter((l) => l.unit_id === '40k-unit-000000883')
    expect(links).toHaveLength(4) // duplicate Vehicle keyword collapsed
    expect(errors).toHaveLength(2)
    expect(errors.join('\n')).toMatch(/unknown faction ZZ/)
    expect(errors.join('\n')).toMatch(/unknown source 999/)
  })

  it('creates no subfaction or detachment nodes', async () => {
    const { bundle } = map40k(await downloadAll(fetcher), 'v')
    expect(new Set(bundle.tables.faction_nodes!.map((f) => f.node_type))).toEqual(new Set(['faction']))
  })
})
