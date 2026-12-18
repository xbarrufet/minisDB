export interface ParsedLoadout {
  name: string
  points: number
}

const HTML_ENTITIES: Record<string, string> = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  nbsp: ' ',
  quot: '"',
}

function decodeEntities(value: string): string {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z][a-z\d]+);/gi, (_, entity: string) => {
    const lower = entity.toLowerCase()
    if (lower.startsWith('#x')) return String.fromCodePoint(Number.parseInt(lower.slice(2), 16))
    if (lower.startsWith('#')) return String.fromCodePoint(Number.parseInt(lower.slice(1), 10))
    return HTML_ENTITIES[lower] ?? `&${entity};`
  })
}

function cleanHtml(value: string): string[] {
  const withSeparators = value
    .replace(/<\/?(?:br|div|li|p|tr|ul|ol)(?:\s[^>]*)?>/gi, '\n')
    .replace(/<[^>]*>/g, '')

  return decodeEntities(withSeparators)
    .split(/\r?\n/)
    .map((entry) => entry.replace(/\s+/g, ' ').trim())
    .filter((entry) => entry.length > 0)
}

export function parseLoadout(value: string): ParsedLoadout[] {
  return cleanHtml(value).map((entry) => {
    const body = entry.includes(':') ? entry.slice(entry.indexOf(':') + 1).trim() : entry
    const cost = body.match(/\b(\d+)\s*pts?\b/i)
    const points = cost ? Number.parseInt(cost[1], 10) : 0
    const name = body.replace(/\s*\b\d+\s*pts?\b\s*/i, ' ').replace(/\s+/g, ' ').trim()
    return { name, points }
  })
}
