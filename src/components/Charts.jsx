import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import { CATEGORIES, monthLabel, money } from '../lib/store'

function Card({ title, children }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-5">
      <h2 className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-neon">{title}</h2>
      <div className="mt-3 h-64">{children}</div>
    </div>
  )
}

const tooltipStyle = {
  background: '#0a110b',
  border: '1px solid #1a2b1d',
  borderRadius: 8,
  fontSize: 13,
  color: '#d7e5d9',
}

const tick = { fontSize: 12, fill: '#7a9a80' }

export function CategoryPie({ expenses, month }) {
  const byCategory = {}
  for (const e of expenses) {
    if (!e.date.startsWith(month)) continue
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount
  }
  const data = Object.entries(byCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  if (data.length === 0) {
    return (
      <Card title="Spending by category">
        <p className="pt-16 text-center font-mono text-sm text-muted">No data this month.</p>
      </Card>
    )
  }

  return (
    <Card title="Spending by category">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
            stroke="#040704"
            strokeWidth={2}
          >
            {data.map((d) => (
              <Cell key={d.name} fill={CATEGORIES.find((c) => c.name === d.name)?.color ?? '#64748b'} />
            ))}
          </Pie>
          <Tooltip formatter={(v) => money(v)} contentStyle={tooltipStyle} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: '#7a9a80' }} />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  )
}

export function MonthlyTrend({ expenses, months }) {
  const data = months.map((m) => ({
    month: monthLabel(m),
    total: expenses
      .filter((e) => e.date.startsWith(m))
      .reduce((s, e) => s + e.amount, 0),
  }))

  return (
    <Card title="Monthly trend">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a2b1d" />
          <XAxis dataKey="month" tick={tick} axisLine={{ stroke: '#1a2b1d' }} tickLine={false} />
          <YAxis tick={tick} tickFormatter={(v) => `€${v}`} axisLine={false} tickLine={false} />
          <Tooltip formatter={(v) => money(v)} contentStyle={tooltipStyle} />
          <Line
            type="monotone"
            dataKey="total"
            stroke="#00ff41"
            strokeWidth={2.5}
            dot={{ r: 3, fill: '#00ff41', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#00ff41' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
