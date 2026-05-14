import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts'
import { getCategoryById } from '../utils/categorizer.js'
import { formatEUR } from '../utils/formatters.js'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { name, value } = payload[0]
  return (
    <div className="bg-bg-card border border-bg-border rounded px-3 py-2 text-xs">
      <p className="text-gray-300 font-medium">{name}</p>
      <p className="text-accent-red font-mono mt-0.5">{formatEUR(Math.abs(value))}</p>
    </div>
  )
}

function BarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-bg-card border border-bg-border rounded px-3 py-2 text-xs space-y-1">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-mono">
          {p.name}: {formatEUR(Math.abs(p.value))}
        </p>
      ))}
    </div>
  )
}

export default function CategoryChart({ transactions }) {
  const expenses = transactions.filter(t => t.amount < 0)

  const byCat = {}
  for (const tx of expenses) {
    const cat = tx.category || 'overige'
    byCat[cat] = (byCat[cat] || 0) + Math.abs(tx.amount)
  }

  const pieData = Object.entries(byCat)
    .map(([id, value]) => {
      const cat = getCategoryById(id)
      return { name: cat.label, value, color: cat.color }
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)

  const barData = pieData.map(d => ({ name: d.name.split(' ')[0], value: d.value, color: d.color }))

  if (pieData.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-gray-600 text-sm">
        Geen uitgavendata voor deze periode
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Pie chart */}
      <div>
        <p className="label-sm mb-3">Verdeling uitgaven</p>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} opacity={0.85} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-3">
          {pieData.map((d, i) => (
            <div key={i} className="flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
              <span className="text-gray-400 truncate">{d.name}</span>
              <span className="text-gray-600 font-mono ml-auto">{formatEUR(d.value, { compact: true })}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bar chart */}
      <div>
        <p className="label-sm mb-3">Top categorieën</p>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} layout="vertical" margin={{ left: 4, right: 8, top: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E1E2E" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: '#6B7280', fontSize: 10, fontFamily: 'IBM Plex Mono' }}
                tickFormatter={v => formatEUR(v, { compact: true })}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: '#9CA3AF', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={72}
              />
              <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              {barData.map((d, i) => (
                <Bar key={i} dataKey="value" fill={d.color} radius={[0, 2, 2, 0]} maxBarSize={14}>
                  {barData.map((entry, idx) => (
                    <Cell key={idx} fill={barData[idx]?.color || '#6B7280'} />
                  ))}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
