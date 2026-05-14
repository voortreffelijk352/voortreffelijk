import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatMonthYear, sortMonthKeys } from '../utils/formatters.js'

export default function MonthSelector({ availableMonths, selectedMonth, onSelect }) {
  const sorted = sortMonthKeys(availableMonths)
  const idx = sorted.indexOf(selectedMonth)

  const prev = idx > 0 ? sorted[idx - 1] : null
  const next = idx < sorted.length - 1 ? sorted[idx + 1] : null

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => prev && onSelect(prev)}
        disabled={!prev}
        className="p-1.5 rounded text-gray-500 hover:text-white hover:bg-bg-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft size={16} />
      </button>

      <div className="relative">
        <select
          value={selectedMonth}
          onChange={e => onSelect(e.target.value)}
          className="input-base pr-8 appearance-none cursor-pointer min-w-[180px] text-center font-medium"
        >
          {sorted.map(m => (
            <option key={m} value={m}>{formatMonthYear(m + '-01')}</option>
          ))}
        </select>
        <ChevronRight size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none rotate-90" />
      </div>

      <button
        onClick={() => next && onSelect(next)}
        disabled={!next}
        className="p-1.5 rounded text-gray-500 hover:text-white hover:bg-bg-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
