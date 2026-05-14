import { useState } from 'react'
import { Plus, Trash2, Download, Upload, RotateCcw, AlertTriangle } from 'lucide-react'
import { ALL_CATEGORIES } from '../data/defaultCategories.js'

export default function Settings({
  knownIbans,
  accountLabels,
  onLabelChange,
  onRemoveAccount,
  rules,
  onAddRule,
  onRemoveRule,
  onResetRules,
  onExport,
  onImport,
  onClearAll,
}) {
  const [newRule, setNewRule] = useState({ field: 'counterName', contains: '', category: 'overige', caseSensitive: false })
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const handleImportFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        onImport(data)
      } catch {
        alert('Ongeldig backup bestand')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-8 max-w-3xl">

      {/* Account labels */}
      <section>
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-blue" />
          Rekening labels
        </h3>
        {knownIbans.length === 0 && (
          <p className="text-gray-600 text-sm">Nog geen rekeningen geïmporteerd.</p>
        )}
        <div className="space-y-2">
          {knownIbans.map(iban => (
            <div key={iban} className="flex items-center gap-3 p-3 card rounded">
              <span className="text-xs font-mono text-gray-400 flex-1 truncate">{iban}</span>
              <select
                value={accountLabels[iban] || ''}
                onChange={e => onLabelChange(iban, e.target.value)}
                className="input-base text-xs"
              >
                <option value="">Geen label</option>
                {['Privé', 'Gezamenlijk', 'Holding'].map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <button
                onClick={() => onRemoveAccount(iban)}
                className="text-gray-700 hover:text-accent-red transition-colors"
                title="Rekening + transacties verwijderen"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Categorisation rules */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-green" />
            Categorisatieregels
          </h3>
          <button onClick={onResetRules} className="btn-ghost text-xs flex items-center gap-1.5">
            <RotateCcw size={12} /> Standaard herstellen
          </button>
        </div>

        {/* Add new rule */}
        <div className="card p-4 mb-4">
          <p className="label-sm mb-3">Nieuwe regel toevoegen</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <select
              value={newRule.field}
              onChange={e => setNewRule(r => ({ ...r, field: e.target.value }))}
              className="input-base text-xs"
            >
              <option value="counterName">Naam tegenpartij</option>
              <option value="description">Omschrijving</option>
              <option value="code">Code</option>
            </select>
            <input
              type="text"
              value={newRule.contains}
              onChange={e => setNewRule(r => ({ ...r, contains: e.target.value }))}
              placeholder="bevat tekst…"
              className="input-base text-xs"
            />
            <select
              value={newRule.category}
              onChange={e => setNewRule(r => ({ ...r, category: e.target.value }))}
              className="input-base text-xs"
            >
              {ALL_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
            <button
              onClick={() => {
                if (newRule.contains.trim()) {
                  onAddRule(newRule)
                  setNewRule(r => ({ ...r, contains: '' }))
                }
              }}
              className="btn-primary text-xs flex items-center gap-1.5 justify-center"
            >
              <Plus size={13} /> Toevoegen
            </button>
          </div>
          <label className="flex items-center gap-2 mt-2 text-xs text-gray-500 cursor-pointer">
            <input
              type="checkbox"
              checked={newRule.caseSensitive}
              onChange={e => setNewRule(r => ({ ...r, caseSensitive: e.target.checked }))}
              className="accent-accent-blue"
            />
            Hoofdlettergevoelig
          </label>
        </div>

        <div className="overflow-hidden rounded border border-bg-border">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-bg-border">
                <th className="px-3 py-2.5 text-left text-gray-500 font-medium">Veld</th>
                <th className="px-3 py-2.5 text-left text-gray-500 font-medium">Bevat</th>
                <th className="px-3 py-2.5 text-left text-gray-500 font-medium">Categorie</th>
                <th className="px-3 py-2.5 text-left text-gray-500 font-medium w-8"></th>
              </tr>
            </thead>
            <tbody>
              {rules.slice(0, 30).map((rule, i) => (
                <tr key={rule.id} className={`border-b border-bg-border last:border-0 ${i % 2 === 0 ? '' : 'bg-white/[0.02]'}`}>
                  <td className="px-3 py-2 text-gray-400">{rule.field === 'counterName' ? 'Naam' : rule.field}</td>
                  <td className="px-3 py-2 font-mono text-gray-300">{rule.contains}</td>
                  <td className="px-3 py-2 text-gray-400">{ALL_CATEGORIES.find(c => c.id === rule.category)?.label || rule.category}</td>
                  <td className="px-3 py-2">
                    <button onClick={() => onRemoveRule(rule.id)} className="text-gray-700 hover:text-accent-red transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rules.length > 30 && (
            <p className="text-gray-600 text-xs px-3 py-2 border-t border-bg-border">
              +{rules.length - 30} meer regels (standaard)
            </p>
          )}
        </div>
      </section>

      {/* Data management */}
      <section>
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-orange" />
          Databeheer
        </h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={onExport}
            className="btn-ghost border border-bg-border flex items-center gap-2"
          >
            <Download size={14} /> Backup exporteren (JSON)
          </button>

          <label className="btn-ghost border border-bg-border flex items-center gap-2 cursor-pointer">
            <Upload size={14} /> Backup importeren
            <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
          </label>

          {!showClearConfirm ? (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="btn-ghost border border-accent-red/30 text-accent-red/70 hover:text-accent-red flex items-center gap-2"
            >
              <Trash2 size={14} /> Alle data wissen
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-accent-red/5 border border-accent-red/30 rounded px-3 py-2">
              <AlertTriangle size={13} className="text-accent-red" />
              <span className="text-xs text-accent-red">Alle data wordt gewist. Zeker weten?</span>
              <button onClick={() => { onClearAll(); setShowClearConfirm(false) }} className="text-xs text-accent-red font-medium hover:underline">Ja, wissen</button>
              <button onClick={() => setShowClearConfirm(false)} className="text-xs text-gray-500 hover:text-white">Annuleren</button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
