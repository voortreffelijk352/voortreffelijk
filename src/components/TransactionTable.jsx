import { useState, useMemo, useCallback } from 'react'
import { Search, Filter, Download, ChevronDown, Check } from 'lucide-react'
import { ALL_CATEGORIES } from '../data/defaultCategories.js'
import { getCategoryById } from '../utils/categorizer.js'
import { formatEUR, formatDate } from '../utils/formatters.js'

export default function TransactionTable({
  transactions,
  accountLabels,
  onCategoryChange,
  onBulkCategoryChange,
}) {
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterIban, setFilterIban] = useState('')
  const [selected, setSelected] = useState(new Set())
  const [bulkCat, setBulkCat] = useState('')
  const [sortField, setSortField] = useState('date')
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 50

  const filtered = useMemo(() => {
    let rows = [...transactions]
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(t =>
        t.counterName?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        t.iban?.toLowerCase().includes(q)
      )
    }
    if (filterCat) rows = rows.filter(t => t.category === filterCat)
    if (filterIban) rows = rows.filter(t => t.iban === filterIban)
    rows.sort((a, b) => {
      let va = a[sortField], vb = b[sortField]
      if (sortField === 'amount') { va = a.amount; vb = b.amount }
      if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      return sortDir === 'asc' ? va - vb : vb - va
    })
    return rows
  }, [transactions, search, filterCat, filterIban, sortField, sortDir])

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('desc') }
    setPage(1)
  }

  const toggleSelect = (id) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selected.size === paginated.length) setSelected(new Set())
    else setSelected(new Set(paginated.map(t => t.id)))
  }

  const applyBulk = () => {
    if (bulkCat && selected.size > 0) {
      onBulkCategoryChange([...selected], bulkCat)
      setSelected(new Set())
      setBulkCat('')
    }
  }

  const exportCSV = () => {
    const rows = filtered.map(t => [
      t.date, t.iban, accountLabels[t.iban] || '',
      t.counterName, t.description,
      t.amount.toFixed(2), t.category
    ])
    const header = ['Datum', 'IBAN', 'Label', 'Tegenpartij', 'Omschrijving', 'Bedrag', 'Categorie']
    const csv = [header, ...rows].map(r => r.join(';')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'transacties.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const knownIbans = [...new Set(transactions.map(t => t.iban))]

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span className="text-gray-700 ml-1">↕</span>
    return <span className="text-accent-blue ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  return (
    <div className="space-y-3">
      {/* Filters row */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
          <input
            type="text"
            placeholder="Zoeken op naam, omschrijving…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="input-base pl-9 w-full"
          />
        </div>

        <select
          value={filterCat}
          onChange={e => { setFilterCat(e.target.value); setPage(1) }}
          className="input-base text-xs"
        >
          <option value="">Alle categorieën</option>
          {ALL_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>

        <select
          value={filterIban}
          onChange={e => { setFilterIban(e.target.value); setPage(1) }}
          className="input-base text-xs"
        >
          <option value="">Alle rekeningen</option>
          {knownIbans.map(iban => (
            <option key={iban} value={iban}>{accountLabels[iban] || iban}</option>
          ))}
        </select>

        <button onClick={exportCSV} className="btn-ghost border border-bg-border flex items-center gap-1.5 text-xs">
          <Download size={12} />
          Export
        </button>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="flex items-center gap-2 bg-accent-blue/10 border border-accent-blue/20 rounded px-3 py-2">
          <span className="text-xs text-accent-blue font-medium">{selected.size} geselecteerd</span>
          <select
            value={bulkCat}
            onChange={e => setBulkCat(e.target.value)}
            className="input-base text-xs ml-auto"
          >
            <option value="">Categorie kiezen…</option>
            {ALL_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <button onClick={applyBulk} disabled={!bulkCat} className="btn-primary text-xs py-1.5 disabled:opacity-40">
            Toepassen
          </button>
          <button onClick={() => setSelected(new Set())} className="btn-ghost text-xs py-1.5">
            Deselecteren
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded border border-bg-border">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-bg-border">
              <th className="px-3 py-2.5 text-left">
                <input
                  type="checkbox"
                  checked={paginated.length > 0 && selected.size === paginated.length}
                  onChange={toggleSelectAll}
                  className="accent-accent-blue"
                />
              </th>
              <th className="px-3 py-2.5 text-left cursor-pointer text-gray-500 font-medium whitespace-nowrap hover:text-white" onClick={() => toggleSort('date')}>
                Datum <SortIcon field="date" />
              </th>
              <th className="px-3 py-2.5 text-left cursor-pointer text-gray-500 font-medium hover:text-white" onClick={() => toggleSort('counterName')}>
                Tegenpartij <SortIcon field="counterName" />
              </th>
              <th className="px-3 py-2.5 text-left text-gray-500 font-medium hidden lg:table-cell">Omschrijving</th>
              <th className="px-3 py-2.5 text-left text-gray-500 font-medium hidden md:table-cell">Rekening</th>
              <th className="px-3 py-2.5 text-right cursor-pointer text-gray-500 font-medium hover:text-white" onClick={() => toggleSort('amount')}>
                Bedrag <SortIcon field="amount" />
              </th>
              <th className="px-3 py-2.5 text-left text-gray-500 font-medium">Categorie</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((tx, i) => {
              const cat = getCategoryById(tx.category)
              const isSelected = selected.has(tx.id)
              return (
                <tr
                  key={tx.id}
                  className={`border-b border-bg-border last:border-0 transition-colors
                    ${i % 2 === 0 ? 'bg-transparent' : 'bg-white/[0.02]'}
                    ${isSelected ? 'bg-accent-blue/5' : 'hover:bg-bg-hover'}
                  `}
                >
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(tx.id)}
                      className="accent-accent-blue"
                    />
                  </td>
                  <td className="px-3 py-2 font-mono text-gray-400 whitespace-nowrap">{formatDate(tx.date)}</td>
                  <td className="px-3 py-2 text-gray-200 max-w-[180px] truncate">{tx.counterName || '—'}</td>
                  <td className="px-3 py-2 text-gray-500 max-w-[220px] truncate hidden lg:table-cell">{tx.description || '—'}</td>
                  <td className="px-3 py-2 hidden md:table-cell">
                    <span className="text-gray-500 text-[10px] font-mono">{accountLabels[tx.iban] || tx.iban?.slice(-8)}</span>
                  </td>
                  <td className={`px-3 py-2 text-right font-mono font-medium whitespace-nowrap
                    ${tx.amount >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                    {formatEUR(tx.amount, { sign: tx.amount > 0 })}
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={tx.category || 'overige'}
                      onChange={e => onCategoryChange(tx.id, e.target.value)}
                      className="text-[10px] bg-transparent border border-bg-border rounded px-1.5 py-0.5 text-gray-400 focus:outline-none focus:border-accent-blue/40 cursor-pointer"
                      style={{ color: cat.color }}
                    >
                      {ALL_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </td>
                </tr>
              )
            })}
            {paginated.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-600 text-sm">
                  Geen transacties gevonden
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{filtered.length} transacties totaal</span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-ghost disabled:opacity-30 px-2 py-1"
            >
              ←
            </button>
            <span className="px-3 py-1">{page} / {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-ghost disabled:opacity-30 px-2 py-1"
            >
              →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
