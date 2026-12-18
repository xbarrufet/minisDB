import { mkdir, writeFile } from 'node:fs/promises'
import { shouldSkip, syncBundle, type RunCounts } from './core/engine.ts'
import { createSupabaseStore } from './core/supabaseStore.ts'
import { ADAPTERS } from './registry.ts'

function usage(): never {
  console.error('Usage: npm run import -- <game> [--dry-run] [--force] [--dump-bundle]')
  console.error(`Games: ${Object.keys(ADAPTERS).join(', ')}`)
  process.exit(2)
}

function printCounts(counts: RunCounts) {
  for (const [table, c] of Object.entries(counts.tables)) {
    if (c.inserted + c.updated + c.unchanged === 0) continue
    console.log(
      `  ${table.padEnd(20)} +${c.inserted} inserted  ~${c.updated} updated  =${c.unchanged} unchanged` +
        (c.failed ? `  !${c.failed} failed` : ''),
    )
  }
  if (counts.mappingErrors.length > 0) {
    console.log(`  Skipped source records: ${counts.mappingErrors.length}`)
    for (const e of counts.mappingErrors.slice(0, 10)) console.log(`    - ${e}`)
  }
}

async function main() {
  const args = process.argv.slice(2)
  const game = args.find((a) => !a.startsWith('--'))
  const flags = new Set(args.filter((a) => a.startsWith('--')))
  const adapter = game ? ADAPTERS[game] : undefined
  if (!adapter) usage()
  for (const f of flags) if (!['--dry-run', '--force', '--dump-bundle'].includes(f)) usage()

  try {
    process.loadEnvFile('.env')
  } catch {
    // .env is optional; variables may come from the environment
  }
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (never VITE_-prefixed).')
    process.exit(2)
  }
  const opts = { force: flags.has('--force'), dryRun: flags.has('--dry-run') }
  const store = createSupabaseStore(url, key)

  const version = await adapter.fetchVersion()
  console.log(`[${adapter.id}] source version: ${version}`)
  if (await shouldSkip(store, adapter.id, version, opts)) {
    console.log('No changes since the last successful import (use --force to compare anyway).')
    return
  }

  console.log('Step 1: downloading...')
  const result = adapter.map(await adapter.download(), version)

  if (flags.has('--dump-bundle')) {
    const dir = `datasources/cache/${adapter.id}`
    await mkdir(dir, { recursive: true })
    await writeFile(`${dir}/bundle.json`, JSON.stringify(result.bundle, null, 2))
    console.log(`Bundle written to ${dir}/bundle.json`)
  }

  console.log(`Step 2: comparing and ${opts.dryRun ? 'planning (dry run)' : 'syncing'}...`)
  const outcome = await syncBundle(store, result, version, opts)
  if (outcome.kind === 'done') {
    printCounts(outcome.counts)
    console.log(outcome.dryRun ? 'Dry run: nothing was written.' : 'Import finished.')
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
