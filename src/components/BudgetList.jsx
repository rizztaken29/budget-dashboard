import { CATEGORIES, money } from '../lib/store'

export default function BudgetList({ budgets, setBudgets, expenses, month }) {
  const spentByCategory = {}
  for (const e of expenses) {
    if (!e.date.startsWith(month)) continue
    spentByCategory[e.category] = (spentByCategory[e.category] || 0) + e.amount
  }

  const update = (name, value) =>
    setBudgets((b) => ({ ...b, [name]: value === '' ? '' : Number(value) }))

  return (
    <div className="rounded-xl border border-line bg-panel p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-neon">Category caps</h2>
        <span className="font-mono text-xs text-muted">
          {money(Object.values(budgets).reduce((s, b) => s + Number(b || 0), 0))} · click to edit
        </span>
      </div>
      <ul className="mt-4 space-y-4">
        {CATEGORIES.map(({ name, color }) => {
          const budget = Number(budgets[name] || 0)
          const spent = spentByCategory[name] || 0
          const pct = budget > 0 ? (spent / budget) * 100 : spent > 0 ? 100 : 0
          const over = budget > 0 && spent > budget
          return (
            <li key={name}>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-medium text-term">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
                  {name}
                </span>
                <span className="flex items-center gap-2 font-mono tabular-nums">
                  <span className={over ? 'font-semibold text-blood' : 'text-term'}>
                    {money(spent)}
                  </span>
                  <span className="text-line">/</span>
                  <input
                    type="number"
                    min="0"
                    value={budgets[name] ?? ''}
                    onChange={(e) => update(name, e.target.value)}
                    className="w-20 rounded border border-transparent bg-transparent px-1 py-0.5 text-right text-muted hover:border-line focus:border-neon focus:bg-black/40 focus:text-neon focus:outline-none"
                  />
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-black/50">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(pct, 100)}%`,
                    background: over ? '#ff2d55' : pct >= 80 ? '#f59e0b' : color,
                    boxShadow: over ? '0 0 8px rgba(255,45,85,0.6)' : undefined,
                  }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
