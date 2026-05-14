import { useState } from 'react'
import { Plus, Trash2, ChevronLeft, ChevronRight, TrendingUp, TrendingDown } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, Cell
} from 'recharts'
import { formatEUR, quarterKeyToLabel } from '../utils/formatters.js'

const CURRENT_Q = (() => {
  const now = new Date()
  const q = Math.ceil((now.getMonth() + 1) / 3)
  return `${now.getFullYear()}-Q${q}`
})()

function genQuarters() {
  const qs = []
  for (let y = 2026; y <= 2027; y++) {
    for (let q = 1; q <= 4; q++) qs.push(`${y}-Q${q}`)
  }
  return qs
}

const ALL_QUARTERS = genQuarters()

function NumberInput({ label, value, onChange, prefix = '€' }) {
  return (
    <div>
      <label className="label-sm block mb-1">{label}</label>
      <div className="relative">
        {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 text-xs">{prefix}</span>}
        <input
          type="number"
          value={value || ''}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          className={`input-base w-full font-mono ${prefix ? 'pl-7' : ''}`}
          placeholder="0"
          step="100"
        />
      </div>
    </div>
  )
}

function ListInput({ label, items, onChange }) {
  const addItem = () => onChange([...items, { name: '', value: 0 }])
  const removeItem = (i) => onChange(items.filter((_, idx) => idx !== i))
  const updateItem = (i, field, val) => onChange(items.map((item, idx) => idx === i ? { ...item, [field]: val } : item))

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="label-sm">{label}</label>
        <button onClick={addItem} className="text-gray-500 hover:text-white transition-colors">
          <Plus size={14} />
        </button>
      </div>
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <div key={i} className="flex gap-2">
            <input
              type="text"
              value={item.name}
              onChange={e => updateItem(i, 'name', e.target.value)}
              placeholder="Naam"
              className="input-base flex-1 text-xs"
            />
            <div className="relative w-32">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-600 text-xs">€</span>
              <input
                type="number"
                value={item.value || ''}
                onChange={e => updateItem(i, 'value', parseFloat(e.target.value) || 0)}
                placeholder="0"
                className="input-base w-full font-mono pl-6 text-xs"
                step="100"
              />
            </div>
            <button onClick={() => removeItem(i)} className="text-gray-700 hover:text-accent-red transition-colors">
              <Trash2 size={13} />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-gray-700 text-xs italic">Nog geen items — klik + om toe te voegen</p>
        )}
      </div>
    </div>
  )
}

function WealthTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-bg-card border border-bg-border rounded px-3 py-2 text-xs space-y-1">
      <p className="text-gray-400 font-medium mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-mono">
          {p.name}: {formatEUR(p.value, { compact: true })}
        </p>
      ))}
    </div>
  )
}

export default function WealthOverview({ getQuarter, setQuarter, calcNetWorth, allQuarterKeys }) {
  const [activeQ, setActiveQ] = useState(CURRENT_Q)

  const data = getQuarter(activeQ)
  const metrics = calcNetWorth(activeQ)

  const update = (path, value) => {
    const clone = structuredClone(data)
    const parts = path.split('.')
    let obj = clone
    for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]]
    obj[parts[parts.length - 1]] = value
    setQuarter(activeQ, clone)
  }

  const allQsWithData = [...new Set([...allQuarterKeys, activeQ])].sort()
  const chartData = allQsWithData.map(k => {
    const m = calcNetWorth(k)
    return {
      name: k.replace('-', ' '),
      Bezittingen: m.totalAssets,
      Schulden: m.totalLiabilities,
      'Netto vermogen': m.personalNetWorth,
      'Incl. onderneming': m.totalNetWorth,
    }
  })

  const qIdx = ALL_QUARTERS.indexOf(activeQ)
  const prevQ = qIdx > 0 ? ALL_QUARTERS[qIdx - 1] : null
  const nextQ = qIdx < ALL_QUARTERS.length - 1 ? ALL_QUARTERS[qIdx + 1] : null

  return (
    <div className="space-y-6">
      {/* Quarter selector */}
      <div className="flex items-center gap-3">
        <button onClick={() => prevQ && setActiveQ(prevQ)} disabled={!prevQ}
          className="p-1.5 rounded text-gray-500 hover:text-white hover:bg-bg-hover disabled:opacity-30 transition-colors">
          <ChevronLeft size={16} />
        </button>
        <select
          value={activeQ}
          onChange={e => setActiveQ(e.target.value)}
          className="input-base font-medium"
        >
          {ALL_QUARTERS.map(q => <option key={q} value={q}>{q.replace('-', ' ')}</option>)}
        </select>
        <button onClick={() => nextQ && setActiveQ(nextQ)} disabled={!nextQ}
          className="p-1.5 rounded text-gray-500 hover:text-white hover:bg-bg-hover disabled:opacity-30 transition-colors">
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Bezittingen', value: metrics.totalAssets, color: 'text-accent-green' },
          { label: 'Schulden', value: metrics.totalLiabilities, color: 'text-accent-red' },
          { label: 'Eigen vermogen', value: metrics.personalNetWorth, color: metrics.personalNetWorth >= 0 ? 'text-accent-blue' : 'text-accent-red' },
          { label: 'Totaal incl. BV', value: metrics.totalNetWorth, color: 'text-accent-orange' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-4">
            <p className="label-sm mb-2">{label}</p>
            <p className={`${color} font-mono text-lg font-semibold`}>{formatEUR(value, { compact: true })}</p>
          </div>
        ))}
      </div>

      {/* Input form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assets */}
        <div className="card p-5 space-y-4">
          <p className="text-sm font-semibold text-accent-green flex items-center gap-2">
            <TrendingUp size={14} /> Bezittingen
          </p>
          <NumberInput label="Eigen woning (WOZ / marktwaarde)" value={data.assets.woning} onChange={v => update('assets.woning', v)} />
          <ListInput label="Spaartegoeden" items={data.assets.spaartegoed || []} onChange={v => update('assets.spaartegoed', v)} />
          <ListInput label="Beleggingen" items={data.assets.beleggingen || []} onChange={v => update('assets.beleggingen', v)} />
          <NumberInput label="Auto (dagwaarde)" value={data.assets.auto} onChange={v => update('assets.auto', v)} />
          <NumberInput label="Overige bezittingen" value={data.assets.overige} onChange={v => update('assets.overige', v)} />
        </div>

        {/* Liabilities */}
        <div className="card p-5 space-y-4">
          <p className="text-sm font-semibold text-accent-red flex items-center gap-2">
            <TrendingDown size={14} /> Schulden
          </p>
          <NumberInput label="Hypotheek (restschuld)" value={data.liabilities.hypotheek} onChange={v => update('liabilities.hypotheek', v)} />
          <NumberInput label="Overige leningen" value={data.liabilities.leningen} onChange={v => update('liabilities.leningen', v)} />
          <NumberInput label="R/C schuld aan BV" value={data.liabilities.rcSchuldBV} onChange={v => update('liabilities.rcSchuldBV', v)} />
          <NumberInput label="Overige schulden" value={data.liabilities.overige} onChange={v => update('liabilities.overige', v)} />
        </div>
      </div>

      {/* Historical chart */}
      {chartData.length > 0 && (
        <div className="card p-5">
          <p className="label-sm mb-4">Vermogensontwikkeling per kwartaal</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ left: 8, right: 8, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E1E2E" />
                <XAxis dataKey="name" tick={{ fill: '#6B7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={v => formatEUR(v, { compact: true })} />
                <Tooltip content={<WealthTooltip />} />
                <Legend wrapperStyle={{ fontSize: 10, color: '#9CA3AF' }} />
                <Line type="monotone" dataKey="Bezittingen" stroke="#10B981" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="Schulden" stroke="#EF4444" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="Netto vermogen" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3, fill: '#3B82F6' }} />
                <Line type="monotone" dataKey="Incl. onderneming" stroke="#F59E0B" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
