import { useMemo, useState } from 'react'
import type { Miniature, PaintingStatus } from './types'

const statuses: PaintingStatus[] = ['SPRUE', 'PRIMED', 'BASE COAT', 'PAINTED', 'COMPLETED']

const initialMiniatures: Miniature[] = [
  { id: 1, name: 'Raven Guard Intercessors', game: 'Warhammer 40,000', faction: 'Space Marines', status: 'PRIMED', quantity: 5 },
  { id: 2, name: 'Kaldstrøm Fusiliers', game: 'Infinity', faction: 'PanOceania', status: 'PAINTED', quantity: 4 },
  { id: 3, name: 'Abrakhan Merchant Guard', game: 'MESBG', faction: 'Harad', status: 'COMPLETED', quantity: 6 },
  { id: 4, name: 'Clone Troopers', game: 'Shatterpoint', faction: 'Galactic Republic', status: 'SPRUE', quantity: 2 },
]

function App() {
  const [miniatures, setMiniatures] = useState(initialMiniatures)
  const [filter, setFilter] = useState<'ALL' | PaintingStatus>('ALL')
  const [search, setSearch] = useState('')

  const visibleMiniatures = useMemo(() => miniatures.filter((miniature) => {
    const matchesStatus = filter === 'ALL' || miniature.status === filter
    const query = search.trim().toLowerCase()
    return matchesStatus && (!query || `${miniature.name} ${miniature.game} ${miniature.faction}`.toLowerCase().includes(query))
  }), [filter, miniatures, search])

  const totals = useMemo(() => ({
    miniatures: miniatures.reduce((total, miniature) => total + miniature.quantity, 0),
    completed: miniatures.filter((miniature) => miniature.status === 'COMPLETED').reduce((total, miniature) => total + miniature.quantity, 0),
    games: new Set(miniatures.map((miniature) => miniature.game)).size,
  }), [miniatures])

  function advanceStatus(id: number) {
    setMiniatures((current) => current.map((miniature) => {
      if (miniature.id !== id) return miniature
      const currentIndex = statuses.indexOf(miniature.status)
      return { ...miniature, status: statuses[Math.min(currentIndex + 1, statuses.length - 1)] }
    }))
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✦</span><span>minis<span className="accent">DB</span></span></div>
        <span className="connection"><span className="status-dot" /> Local preview</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">COL·LECCIÓ DE MINIATURES</p>
          <h1>El teu arsenal, <em>en ordre.</em></h1>
          <p className="subtitle">Gestiona, pinta i mantén al dia la teva base de dades de miniatures.</p>
        </div>
        <button className="primary-button" onClick={() => alert('El formulari d’alta s’afegirà en el proper pas.')}>+ Afegir miniatures</button>
      </section>

      <section className="stats-grid" aria-label="Resum de la col·lecció">
        <article className="stat-card"><span>Total miniatures</span><strong>{totals.miniatures}</strong><small>en la col·lecció</small></article>
        <article className="stat-card"><span>Completades</span><strong>{totals.completed}</strong><small>miniatures acabades</small></article>
        <article className="stat-card"><span>Jocs</span><strong>{totals.games}</strong><small>universos representats</small></article>
      </section>

      <section className="collection-panel">
        <div className="panel-heading"><div><p className="eyebrow">INVENTARI</p><h2>Miniatures</h2></div><span className="count-badge">{visibleMiniatures.length} registres</span></div>
        <div className="toolbar"><input aria-label="Cerca miniatures" placeholder="Cerca per nom, joc o facció..." value={search} onChange={(event) => setSearch(event.target.value)} /><select aria-label="Filtra per estat" value={filter} onChange={(event) => setFilter(event.target.value as 'ALL' | PaintingStatus)}><option value="ALL">Tots els estats</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></div>
        <div className="table-wrap"><table><thead><tr><th>Miniatura</th><th>Joc</th><th>Facció</th><th>Quantitat</th><th>Estat</th><th aria-label="Accions" /></tr></thead><tbody>{visibleMiniatures.map((miniature) => <tr key={miniature.id}><td className="name-cell">{miniature.name}</td><td>{miniature.game}</td><td>{miniature.faction}</td><td>{miniature.quantity}</td><td><span className={`status status-${miniature.status.toLowerCase().replace(' ', '-')}`}>{miniature.status}</span></td><td><button className="advance-button" onClick={() => advanceStatus(miniature.id)} title="Avança l’estat">→</button></td></tr>)}</tbody></table>{visibleMiniatures.length === 0 && <p className="empty-state">No s’han trobat miniatures.</p>}</div>
      </section>
      <footer><span>minisDB · scaffold inicial</span><span>Preparat per connectar amb Supabase</span></footer>
    </main>
  )
}

export default App
