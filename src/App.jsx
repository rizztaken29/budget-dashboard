import { useMemo, useState } from 'react'
import {
  useExpenses, useBudgets, useFixed, useIncome, useVariableBudget, useAccounts,
  fixedTotal, todayISO, budgetExpenses,
} from './lib/store'
import MatrixRain from './components/MatrixRain'
import SummaryCards from './components/SummaryCards'
import AccountBalances from './components/AccountBalances'
import BudgetOverview from './components/BudgetOverview'
import BudgetList from './components/BudgetList'
import ExpenseForm from './components/ExpenseForm'
import ExpenseTable from './components/ExpenseTable'
import { CategoryPie, MonthlyTrend } from './components/Charts'

function lastMonths(n, from = todayISO().slice(0, 7)) {
  const [y, m] = from.split('-').map(Number)
  const out = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1)
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  return out
}

export default function App() {
  const [expenses, setExpenses] = useExpenses()
  const [budgets, setBudgets] = useBudgets()
  const [fixed, setFixed] = useFixed()
  const [income, setIncome] = useIncome()
  const [variable, setVariable] = useVariableBudget()
  const [accounts] = useAccounts()

  const [month, setMonth] = useState(todayISO().slice(0, 7))
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const months = useMemo(() => lastMonths(6), [])

  // Forex-card spending runs on its own money, so it is kept out of the
  // €992 budget: KPI totals, category caps and charts use `main` only,
  // while the expense table and account balances see everything.
  const main = useMemo(() => budgetExpenses(expenses), [expenses])

  const ft = fixedTotal(fixed)
  const totalBudget = ft + Number(variable || 0)

  const addOrUpdate = (data) => {
    if (editing) {
      setExpenses((list) => list.map((e) => (e.id === editing.id ? { ...data, id: editing.id } : e)))
    } else {
      setExpenses((list) => [...list, { ...data, id: crypto.randomUUID() }])
      setMonth(data.date.slice(0, 7))
    }
    setFormOpen(false)
    setEditing(null)
  }

  const edit = (e) => {
    setEditing(e)
    setFormOpen(true)
  }

  const remove = (id) => setExpenses((list) => list.filter((e) => e.id !== id))

  const shiftMonth = (delta) => {
    const [y, m] = month.split('-').map(Number)
    const d = new Date(y, m - 1 + delta, 1)
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }

  return (
    <div className="min-h-screen">
      <MatrixRain />

      <header className="sticky top-0 z-40 border-b border-line bg-black/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-3">
          <h1 className="font-mono text-lg font-bold uppercase tracking-[0.2em]">
            <span className="text-neon glow-green">Budget</span>
            <span className="text-line">_</span>
            <span className="text-blood glow-red">Dashboard</span>
          </h1>
          <div className="ml-auto flex items-center gap-1 rounded border border-line bg-panel p-1 font-mono">
            <button
              onClick={() => shiftMonth(-1)}
              className="rounded px-2 py-1 text-sm text-muted hover:bg-line hover:text-neon"
              aria-label="Previous month"
            >
              ‹
            </button>
            <span className="min-w-32 text-center text-sm font-medium text-neon">{month}</span>
            <button
              onClick={() => shiftMonth(1)}
              className="rounded px-2 py-1 text-sm text-muted hover:bg-line hover:text-neon"
              aria-label="Next month"
            >
              ›
            </button>
          </div>
          <button
            onClick={() => { setEditing(null); setFormOpen(true) }}
            className="rounded-lg bg-neon px-4 py-2 text-sm font-semibold text-black shadow-[0_0_16px_rgba(0,255,65,0.35)] hover:bg-neon-dim"
          >
            + Add expense
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl space-y-4 px-4 py-6">
        <SummaryCards
          expenses={main} month={month} income={income} totalBudget={totalBudget} ft={ft}
        />

        <AccountBalances accounts={accounts} expenses={expenses} fixed={fixed} month={month} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2"><CategoryPie expenses={main} month={month} /></div>
          <BudgetOverview
            income={income} setIncome={setIncome}
            variable={variable} setVariable={setVariable}
            fixed={fixed} setFixed={setFixed}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <BudgetList budgets={budgets} setBudgets={setBudgets} expenses={main} month={month} />
          <div className="lg:col-span-2"><MonthlyTrend expenses={main} months={months} /></div>
        </div>

        <ExpenseTable expenses={expenses} month={month} onEdit={edit} onDelete={remove} />
      </main>

      <ExpenseForm
        key={editing?.id ?? 'new'}
        open={formOpen}
        initial={editing}
        onSave={addOrUpdate}
        onClose={() => { setFormOpen(false); setEditing(null) }}
      />
    </div>
  )
}
