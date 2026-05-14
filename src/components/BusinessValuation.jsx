import { useState } from 'react'
import { Building2, Info, TrendingUp } from 'lucide-react'
import { formatEUR } from '../utils/formatters.js'

export default function BusinessValuation({ quarterKey, getQuarter, setQuarter, transactions, accountLabels }) {
  const [showInfo, setShowInfo] = useState(false)
  const data = getQuarter(quarterKey)
  const biz = data.business || { jaarwinst: 0, multiple: 5, bvSchulden: 0 }

  const update = (field, value) => {
    const clone = structuredClone(data)
    clone.business = { ...clone.business, [field]: value }
    setQuarter(quarterKey, clone)
  }

  // Auto-calculate jaarwinst from last 12 months Holding transactions
  const calcAutoWinst = () => {
    const holdingIbans = Object.entries(accountLabels)
      .filter(([, label]) => label === 'Holding')
      .map(([iban]) => iban)
    if (!holdingIbans.length) return null

    const twelveMonthsAgo = new Date()
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12)
    const cutoff = twelveMonthsAgo.toISOString().slice(0, 10)

    const holdingTx = transactions.filter(t =>
      holdingIbans.includes(t.iban) && t.date >= cutoff
    )
    const netIncome = holdingTx.reduce((s, t) => s + t.amount, 0)
    return Math.round(netIncome)
  }

  const autoWinst = calcAutoWinst()
  const enterpriseValue = (biz.jaarwinst || 0) * (biz.multiple || 5)
  const equityValue = Math.max(0, enterpriseValue - (biz.bvSchulden || 0))

  return (
    <div className="card p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 size={16} className="text-accent-orange" />
          <h3 className="text-sm font-semibold">Ondernemingswaarde (Holding)</h3>
        </div>
        <button onClick={() => setShowInfo(!showInfo)} className="text-gray-600 hover:text-gray-400 transition-colors">
          <Info size={15} />
        </button>
      </div>

      {showInfo && (
        <div className="bg-bg-base border border-bg-border rounded p-3 text-xs text-gray-400 space-y-1">
          <p><strong className="text-gray-300">Enterprise Value</strong> = Jaarwinst × Multiple</p>
          <p><strong className="text-gray-300">Equity Value</strong> = Enterprise Value − Schulden in BV</p>
          <p className="text-gray-600 mt-2">Gangbare multiples voor dienstverlening: 3–8x EBITDA. Hogere multiples bij snelle groei, lagere bij cyclische activiteiten.</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="label-sm block mb-1">Jaarwinst (€)</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-600 text-xs">€</span>
              <input
                type="number"
                value={biz.jaarwinst || ''}
                onChange={e => update('jaarwinst', parseFloat(e.target.value) || 0)}
                className="input-base w-full font-mono pl-6"
                step="1000"
                placeholder="0"
              />
            </div>
            {autoWinst !== null && (
              <button
                onClick={() => update('jaarwinst', autoWinst)}
                title="Berekend uit Holding transacties (laatste 12 mnd)"
                className="btn-ghost border border-bg-border text-xs whitespace-nowrap"
              >
                Auto ({formatEUR(autoWinst, { compact: true })})
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="label-sm block mb-1">Multiple (×)</label>
          <input
            type="number"
            value={biz.multiple || ''}
            onChange={e => update('multiple', parseFloat(e.target.value) || 1)}
            className="input-base w-full font-mono"
            step="0.5"
            min="1"
            max="20"
            placeholder="5"
          />
        </div>

        <div>
          <label className="label-sm block mb-1">Schulden in BV (€)</label>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-600 text-xs">€</span>
            <input
              type="number"
              value={biz.bvSchulden || ''}
              onChange={e => update('bvSchulden', parseFloat(e.target.value) || 0)}
              className="input-base w-full font-mono pl-6"
              step="1000"
              placeholder="0"
            />
          </div>
        </div>
      </div>

      {/* Result cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        <div className="bg-bg-base border border-bg-border rounded p-3">
          <p className="label-sm mb-1.5">Enterprise Value</p>
          <p className="text-accent-orange font-mono text-xl font-semibold">{formatEUR(enterpriseValue)}</p>
          <p className="text-gray-600 text-[10px] mt-1">{formatEUR(biz.jaarwinst || 0)} × {biz.multiple || 5}x</p>
        </div>
        <div className="bg-bg-base border border-bg-border rounded p-3">
          <p className="label-sm mb-1.5">Schulden correctie</p>
          <p className="text-accent-red font-mono text-xl font-semibold">− {formatEUR(biz.bvSchulden || 0)}</p>
          <p className="text-gray-600 text-[10px] mt-1">Schulden in BV</p>
        </div>
        <div className="bg-accent-orange/5 border border-accent-orange/20 rounded p-3">
          <p className="label-sm mb-1.5 text-accent-orange/70">Equity Value</p>
          <p className="text-accent-orange font-mono text-xl font-semibold">{formatEUR(equityValue)}</p>
          <p className="text-gray-600 text-[10px] mt-1">Aandeelhouderswaarde</p>
        </div>
      </div>
    </div>
  )
}
