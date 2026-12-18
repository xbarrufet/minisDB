import type { Row } from '../../core/types.ts'

/**
 * Parses a Wahapedia export file: UTF-8, "|" delimiter, optional BOM, a trailing
 * delimiter on every line. Quotes are literal (they appear inside HTML), so no
 * CSV quoting is applied. All values stay text.
 */
export function parseWahapediaCsv(text: string, file: string): { header: string[]; rows: Row[] } {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.length > 0)
  if (lines.length === 0) throw new Error(`${file}: empty file`)
  const cells = (line: string) => {
    const parts = line.split('|')
    if (parts[parts.length - 1] === '') parts.pop()
    return parts
  }
  const header = cells(lines[0])
  const rows: Row[] = []
  for (let i = 1; i < lines.length; i++) {
    const parts = cells(lines[i])
    if (parts.length !== header.length) {
      throw new Error(`${file}: line ${i + 1} has ${parts.length} columns, expected ${header.length}`)
    }
    const row: Row = {}
    header.forEach((h, idx) => (row[h] = parts[idx]))
    rows.push(row)
  }
  return { header, rows }
}
