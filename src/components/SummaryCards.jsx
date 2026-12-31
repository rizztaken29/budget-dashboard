import { money, monthLabel, SAVINGS_GOAL } from '../lib/store'

const KINDS = [
  { key: 'income', label: 'Income', hint: () => 'per month' },
  { key: 'spent', label: 'Total spent', hint: (m) => `incl. fixed · ${monthLabel(m)}` },
  { key: 'left', label: 'Budget left', hint: () => 'budget − spent' },
  { key: 'savings', label: 'Left to save', hint: () => `target ≥ ${money(SAVINGS_GOAL)} / month` },
]

function Icon({ path }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  )
}

const ICONS = {
  income: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 9v1m-8-4h4m8-4h4M5 6h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2z',
  spent: 'M13 17h8m0 0V9m0 8l-8-8m0 8L3 9m2-6h6a2 2 0 012 2v2H5V5a2 2 0 012-2z',
  left: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  savings: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
}

export default function SummaryCards({ expenses, month, income, totalBudget, ft }) {
  const thisMonth = expenses.filter((e) => e.date.startsWith(month))
  const variableSpent = thisMonth.reduce((s, e) => s + e.amount, 0)
  const spent = ft + variableSpent
  const left = totalBudget - spent
  const savings = Number(income || 0) - spent

  const values = {
    income: money(income),
    spent: money(spent),
    left: money(left),
    savings: money(savings),
  }

  const green = 'text-neon glow-green'
  const red = 'text-blood glow-red'

  const valueColor = {
    income: green,
    spent: 'text-term',
    left: left >= 0 ? green : red,
    savings: savings >= SAVINGS_GOAL ? green : savings >= 0 ? 'text-amber-300' : red,
  }

  const iconBg = {
    income: 'bg-neon/10 text-neon',
    spent: 'bg-blood/10 text-blood',
    left: left >= 0 ? 'bg-neon/10 text-neon' : 'bg-blood/10 text-blood',
    savings:
      savings >= SAVINGS_GOAL
        ? 'bg-neon/10 text-neon'
        : savings >= 0
          ? 'bg-amber-400/10 text-amber-300'
          : 'bg-blood/10 text-blood',
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {KINDS.map(({ key, label, hint }) => (
        <div key={key} className="rounded-xl border border-line bg-panel p-5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.15em] text-muted">{label}</p>
            <span className={`rounded-lg p-2 ${iconBg[key]}`}>
              <Icon path={ICONS[key]} />
            </span>
          </div>
          <p className={`mt-2 font-mono text-2xl font-bold tabular-nums ${valueColor[key]}`}>
            {values[key]}
          </p>
          <p className="mt-1 text-xs text-muted/70">{hint(month)}</p>
        </div>
      ))}
    </div>
  )
}
