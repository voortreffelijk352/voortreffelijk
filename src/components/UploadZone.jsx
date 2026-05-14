import { useState, useRef, useCallback } from 'react'
import { Upload, FileText, CheckCircle, AlertCircle, X, ChevronDown } from 'lucide-react'
import { parseRabobankCSV, generateTestCSV } from '../utils/raboParser.js'

const ACCOUNT_TYPE_OPTIONS = ['Privé', 'Gezamenlijk', 'Holding']

export default function UploadZone({ accountLabels, onTransactions, onLabelChange }) {
  const [dragging, setDragging] = useState(false)
  const [results, setResults] = useState([])
  const [pendingLabel, setPendingLabel] = useState({})
  const inputRef = useRef(null)

  const processFiles = useCallback(async (files) => {
    const newResults = []
    for (const file of files) {
      try {
        const text = await file.text()
        const { transactions, iban } = parseRabobankCSV(text, file.name)
        const existingLabel = accountLabels[iban] || ''
        newResults.push({ file: file.name, iban, transactions, label: existingLabel, ok: true })
        setPendingLabel(prev => ({ ...prev, [iban]: existingLabel }))
      } catch (e) {
        newResults.push({ file: file.name, iban: null, transactions: [], label: '', ok: false, error: e.message })
      }
    }
    setResults(prev => [...prev, ...newResults])
  }, [accountLabels])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    const files = [...e.dataTransfer.files].filter(f => f.name.endsWith('.csv'))
    if (files.length) processFiles(files)
  }, [processFiles])

  const onFileChange = useCallback((e) => {
    const files = [...e.target.files]
    if (files.length) processFiles(files)
    e.target.value = ''
  }, [processFiles])

  const confirmImport = useCallback(() => {
    for (const r of results) {
      if (r.ok && r.iban) {
        const label = pendingLabel[r.iban] || r.label
        onLabelChange(r.iban, label)
        onTransactions(r.transactions)
      }
    }
    setResults([])
    setPendingLabel({})
  }, [results, pendingLabel, onTransactions, onLabelChange])

  const loadTestData = useCallback(() => {
    const testAccounts = [
      { iban: 'NL01RABO0000000001', label: 'Privé' },
      { iban: 'NL02RABO0000000002', label: 'Gezamenlijk' },
      { iban: 'NL03RABO0000000003', label: 'Holding' },
    ]
    const months = ['2026-01', '2026-02', '2026-03', '2026-04']
    const allTx = []
    for (const acct of testAccounts) {
      const csv = generateTestCSV(acct.iban, acct.label, months)
      const { transactions } = parseRabobankCSV(csv, `testdata-${acct.label}.csv`)
      onLabelChange(acct.iban, acct.label)
      allTx.push(...transactions)
    }
    onTransactions(allTx)
  }, [onTransactions, onLabelChange])

  return (
    <div className="space-y-4">
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded cursor-pointer transition-all duration-200 p-10 flex flex-col items-center gap-3
          ${dragging
            ? 'border-accent-blue bg-accent-blue/5 shadow-[0_0_20px_rgba(59,130,246,0.1)]'
            : 'border-bg-border hover:border-accent-blue/40 hover:bg-bg-hover'
          }`}
      >
        <Upload size={28} className={dragging ? 'text-accent-blue' : 'text-gray-500'} />
        <div className="text-center">
          <p className="text-sm text-gray-300 font-medium">Sleep CSV-bestanden hierheen</p>
          <p className="text-xs text-gray-600 mt-1">of klik om te bladeren — Rabobank CSV formaat</p>
        </div>
        <input ref={inputRef} type="file" accept=".csv" multiple onChange={onFileChange} className="hidden" />
      </div>

      {results.length > 0 && (
        <div className="card p-4 space-y-3">
          <p className="label-sm">Geïmporteerde bestanden</p>
          {results.map((r, i) => (
            <div key={i} className="flex items-start gap-3 py-2 border-b border-bg-border last:border-0">
              {r.ok
                ? <CheckCircle size={16} className="text-accent-green mt-0.5 shrink-0" />
                : <AlertCircle size={16} className="text-accent-red mt-0.5 shrink-0" />
              }
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-300 truncate">{r.file}</p>
                {r.ok && (
                  <p className="text-xs text-gray-600 font-mono mt-0.5">{r.iban} — {r.transactions.length} transacties</p>
                )}
                {!r.ok && <p className="text-xs text-accent-red mt-0.5">{r.error}</p>}
              </div>
              {r.ok && r.iban && (
                <div className="relative shrink-0">
                  <select
                    value={pendingLabel[r.iban] || ''}
                    onChange={e => setPendingLabel(prev => ({ ...prev, [r.iban]: e.target.value }))}
                    className="input-base text-xs pr-7 appearance-none"
                  >
                    <option value="">Label kiezen…</option>
                    {ACCOUNT_TYPE_OPTIONS.map(o => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                </div>
              )}
            </div>
          ))}

          <div className="flex gap-2 pt-1">
            <button onClick={confirmImport} className="btn-primary">
              Importeren
            </button>
            <button onClick={() => setResults([])} className="btn-ghost">
              Annuleren
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-bg-border" />
        <span className="text-xs text-gray-600">of</span>
        <div className="flex-1 h-px bg-bg-border" />
      </div>

      <button
        onClick={loadTestData}
        className="w-full btn-ghost border border-bg-border py-2.5 text-gray-400 hover:text-white"
      >
        <FileText size={14} className="inline mr-2" />
        Testdata laden (3 rekeningen, jan–apr 2026)
      </button>
    </div>
  )
}
