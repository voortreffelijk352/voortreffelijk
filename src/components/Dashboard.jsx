import { useMemo, useState } from 'react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import AccountCard from './AccountCard.jsx'
import MonthSelector from './MonthSelector.jsx'
import CategoryChart from './CategoryChart.jsx'
import { formatEUR, getMonthKey, sortMonthKeys, monthKeyToLabel } from '../utils/formatters.js'
import { TrendingUp, TrendingDown, Activity } from 'lucide-react'

const ACCOUNT_COLORS = { 'Privé': '#3B82F6', 'Gezamenlijk': '#10B981', 'Holding': '#F59E0B' }

function ChartTooltip({ active, payload, label }) {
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

export default function Dashboard({ transactions, accountLabels }) {
  const allMonths = useMemo(() => {
    const keys = new Set(transactions.map(t => getMonthKey(t.date)).filter(Boolean))
    const sorted = sortMonthKeys([...keys])
    return sorted.length > 0 ? sorted : ['2026-01']
  }, [transactions])

  const [selectedMonth, setSelectedMonth] = useState(() => allMonths[allMonths.length - 1])

  const monthTxs = useMemo(() =>
    transactions.filter(t => getMonthKey(t.date) === selectedMonth),
    [transactions, selectedMonth]
  )

  const knownIbans = useMemo(() => [...new Set(transactions.map(t => t.iban))], [transactions])

  const accountStats = useMemo(() => {
    return knownIbans.map(iban => {
      const txs = monthTxs.filter(t => t.iban === iban)
      const income = txs.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
      const expenses = txs.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0)
      return { iban, label: accountLabels[iban] || iban, income, expenses, net: income + expenses }
    })
  }, [knownIbans, monthTxs, accountLabels])

  const totals = useMemo(() => ({
    income: accountStats.reduce((s, a) => s + a.income, 0),
    expenses: accountStats.reduce((s, a) => s + a.expenses, 0),
    net: accountStats.reduce((s, a) => s + a.net, 0),
  }), [accountStats])

  const trendData = useMemo(() => {
    return sortMonthKeys(allMonths).map(m => {
      const txs = transactions.filter(t => getMonthKey(t.date) === m)
      const row = { name: monthKeyToLabel(m) }
      for (const iban of knownIbans) {
        const label = accountLabels[iban] || iban.slice(-6)
        const balance = txs.filter(t => t.iban === iban).reduce((s, t) => s + t.amount, 0)
        row[label] = parseFloat(balance.toFixed(2))
      }
      row['Inkomsten'] = parseFloat(txs.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0).toFixed(2))
      row['Uitgaven'] = parseFloat(Math.abs(txs.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0)).toFixed(2))
      return row
    })
  }, [allMonths, transactions, knownIbans, accountLabels])

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Activity size={40} className="text-gray-700 mb-4" />
        <h2 className="text-lg font-semibold text-gray-400 mb-2">Geen transactiedata</h2>
        <p className="text-gray-600 text-sm max-w-sm">
          Importeer Rabobank CSV-bestanden via het tabblad Importeren of laad testdata om te beginnen.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with month selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Overzicht</h2>
          <p className="text-xs text-gray-600 mt-0.5">{transactions.length} transacties geladen</p>
        </div>
        <MonthSelector
          availableMonths={allMonths}
          selectedMonth={selectedMonth}
          onSelect={setSelectedMonth}
        />
      </div>

      {/* Combined totals */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Totaal inkomsten', value: totals.income, color: 'text-accent-green' },
          { label: 'Totaal uitgaven', value: Math.abs(totals.expenses), color: 'text-accent-red' },
          { label: 'Netto', value: totals.net, color: totals.net >= 0 ? 'text-accent-blue' : 'text-accent-red' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-4">
            <p className="label-sm mb-2">{label}</p>
            <p className={`${color} font-mono text-xl font-semibold`}>{formatEUR(value)}</p>
          </div>
        ))}
      </div>

      {/* Per-account cards */}
      <div>
        <p className="label-sm mb-3">Per rekening — {selectedMonth}</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {accountStats.map(a => (
            <AccountCard
              key={a.iban}
              iban={a.iban}
              label={a.label}
              income={a.income}
              expenses={a.expenses}
              net={a.net}
            />
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Netto per maand */}
        <div className="card p-5">
          <p className="label-sm mb-4">Netto per maand (inkomsten vs uitgaven)</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} margin={{ left: 4, right: 4, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E1E2E" />
                <XAxis dataKey="name" tick={{ fill: '#6B7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={v => formatEUR(v, { compact: true })} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Legend wrapperStyle={{ fontSize: 10, color: '#9CA3AF' }} />
                <Bar dataKey="Inkomsten" fill="#10B981" opacity={0.8} radius={[2, 2, 0, 0]} />
                <Bar dataKey="Uitgaven" fill="#EF4444" opacity={0.8} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Saldoverloop per rekening */}
        <div className="card p-5">
          <p className="label-sm mb-4">Netto saldo per rekening per maand</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ left: 4, right: 4, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E1E2E" />
                <XAxis dataKey="name" tick={{ fill: '#6B7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} tickFormatter={v => formatEUR(v, { compact: true })} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 10, color: '#9CA3AF' }} />
                {knownIbans.map(iban => {
                  const label = accountLabels[iban] || iban.slice(-6)
                  const color = ACCOUNT_COLORS[accountLabels[iban]] || '#6B7280'
                  return (
                    <Line key={iban} type="monotone" dataKey={label} stroke={color} strokeWidth={2} dot={{ r: 3, fill: color }} />
                  )
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category analysis for selected month */}
      <div className="card p-5">
        <p className="label-sm mb-4">Categorie-analyse — {selectedMonth}</p>
        <CategoryChart transactions={monthTxs} />
      </div>
    </div>
  )
}
