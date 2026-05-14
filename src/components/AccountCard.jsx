import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { formatEUR } from '../utils/formatters.js'

const ACCOUNT_COLORS = {
  'Privé': { border: 'border-accent-blue/30', glow: 'hover:shadow-[0_0_16px_rgba(59,130,246,0.1)]', badge: 'bg-accent-blue/10 text-accent-blue', dot: 'bg-accent-blue' },
  'Gezamenlijk': { border: 'border-accent-green/30', glow: 'hover:shadow-[0_0_16px_rgba(16,185,129,0.1)]', badge: 'bg-accent-green/10 text-accent-green', dot: 'bg-accent-green' },
  'Holding': { border: 'border-accent-orange/30', glow: 'hover:shadow-[0_0_16px_rgba(245,158,11,0.1)]', badge: 'bg-accent-orange/10 text-accent-orange', dot: 'bg-accent-orange' },
}

const DEFAULT_COLORS = { border: 'border-bg-border', glow: '', badge: 'bg-gray-800 text-gray-400', dot: 'bg-gray-600' }

export default function AccountCard({ iban, label, income, expenses, net, onClick }) {
  const colors = ACCOUNT_COLORS[label] || DEFAULT_COLORS
  const isPositive = net >= 0

  return (
    <button
      onClick={onClick}
      className={`card card-hover ${colors.border} ${colors.glow} p-5 text-left w-full transition-all duration-200`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-sm ${colors.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
            {label || 'Onbekend'}
          </div>
          <p className="text-xs text-gray-600 font-mono mt-1.5 tracking-wider">{iban}</p>
        </div>
        <div className={`flex items-center gap-1 text-sm font-mono font-medium ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
          {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {formatEUR(net, { sign: true })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="label-sm mb-1">Inkomsten</p>
          <p className="text-accent-green font-mono font-medium text-sm">{formatEUR(income)}</p>
        </div>
        <div>
          <p className="label-sm mb-1">Uitgaven</p>
          <p className="text-accent-red font-mono font-medium text-sm">{formatEUR(Math.abs(expenses))}</p>
        </div>
      </div>
    </button>
  )
}
