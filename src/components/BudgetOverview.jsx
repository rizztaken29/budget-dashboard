import { useState } from 'react'
import { moneyExact, fixedTotal, SAVINGS_GOAL } from '../lib/store'

export default function BudgetOverview({
  income, setIncome,
  variable, setVariable,
  fixed, setFixed,
}) {
  const [newName, setNewName] = useState('')
  const [newAmount, setNewAmount] = useState('')

  const ft = fixedTotal(fixed)
  const vb = Number(variable || 0)
  const budget = ft + vb

  const updateFixed = (id, patch) =>
    setFixed((list) => list.map((f) => (f.id === id ? { ...f, ...patch } : f)))
  const removeFixed = (id) => setFixed((list) => list.filter((f) => f.id !== id))
  const addFixed = (e) => {
    e.preventDefault()
    if (!newName.trim() || !(Number(newAmount) > 0)) return
    setFixed((list) => [
      ...list,
      { id: crypto.randomUUID(), name: newName.trim(), amount: Number(newAmount), account: '' },
    ])
    setNewName('')
    setNewAmount('')
  }

  const numInput =
    'w-24 rounded border border-transparent bg-transparent px-1 py-0.5 text-right font-mono tabular-nums text-muted hover:border-line focus:border-neon focus:bg-black/40 focus:text-neon focus:outline-none'
  const dayInput =
    'w-12 rounded border border-transparent bg-transparent px-1 py-0.5 text-center font-mono tabular-nums text-muted/70 hover:border-line focus:border-neon focus:bg-black/40 focus:text-neon focus:outline-none'

  const field =
    'min-w-0 flex-1 rounded border border-line bg-black/40 px-2 py-1 text-sm text-term placeholder:text-muted/50 focus:border-neon focus:outline-none'

  return (
    <div className="rounded-xl border border-line bg-panel p-5">
      <h2 className="font-mono text-sm font-semibold uppercase tracking-[0.15em] text-neon">Monthly budget</h2>

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-muted">Income</span>
        <input
          type="number" min="0" step="0.01" value={income}
          onChange={(e) => setIncome(e.target.value === '' ? 0 : Number(e.target.value))}
          className={numInput + ' font-semibold text-term'}
        />
      </div>

      <div className="mt-4 border-t border-line pt-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-term">Fixed expenses</span>
          <span className="font-mono tabular-nums font-semibold text-term">{moneyExact(ft)}</span>
        </div>
        <ul className="mt-2 space-y-1.5">
          {fixed.map((f) => (
            <li key={f.id} className="flex items-center justify-between gap-2 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-muted">
                <span className="h-2 w-2 shrink-0 rounded-full bg-line" />
                <span className="truncate">{f.name}</span>
                {f.account && (
                  <span className="shrink-0 rounded border border-neon/30 px-1 font-mono text-[9px] uppercase tracking-wider text-neon/80">
                    {f.account}
                  </span>
                )}
                {f.prepaid && (
                  <span className="shrink-0 rounded border border-amber-400/40 px-1 font-mono text-[9px] uppercase tracking-wider text-amber-300/90">
                    {f.prepaid}
                  </span>
                )}
                {f.day ? (
                  <input
                    type="number" min="1" max="31" title="due day of month"
                    value={f.day}
                    onChange={(e) => updateFixed(f.id, { day: e.target.value === '' ? '' : Number(e.target.value) })}
                    className={dayInput}
                  />
                ) : (
                  <span className="shrink-0 font-mono text-[9px] uppercase tracking-wider text-muted/50">
                    no schedule
                  </span>
                )}
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <input
                  type="number" min="0" step="0.01" value={f.amount}
                  onChange={(e) => updateFixed(f.id, { amount: e.target.value === '' ? '' : Number(e.target.value) })}
                  className={numInput}
                />
                <button
                  onClick={() => removeFixed(f.id)}
                  aria-label={`Remove ${f.name}`}
                  className="h-5 w-5 rounded text-line hover:bg-blood/10 hover:text-blood"
                >
                  ×
                </button>
              </span>
            </li>
          ))}
        </ul>

        <form onSubmit={addFixed} className="mt-2 flex gap-1.5">
          <input
            className={field}
            placeholder="New fixed expense" value={newName} onChange={(e) => setNewName(e.target.value)}
          />
          <input
            type="number" min="0" step="0.01"
            className="w-20 rounded border border-line bg-black/40 px-2 py-1 text-sm text-term placeholder:text-muted/50 focus:border-neon focus:outline-none"
            placeholder="€" value={newAmount} onChange={(e) => setNewAmount(e.target.value)}
          />
          <button className="rounded border border-line px-2.5 py-1 font-mono text-sm text-neon hover:bg-neon/10">
            +
          </button>
        </form>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-sm">
        <span className="text-muted">Flexible budget</span>
        <input
          type="number" min="0" step="1" value={variable}
          onChange={(e) => setVariable(e.target.value === '' ? 0 : Number(e.target.value))}
          className={numInput + ' font-semibold text-term'}
        />
      </div>

      <div className="mt-3 rounded-lg border border-neon/30 bg-neon/5 px-3 py-2.5 text-sm">
        <div className="flex justify-between">
          <span className="font-medium text-neon/90">Total budget</span>
          <span className="font-mono font-semibold tabular-nums text-neon glow-green">{moneyExact(budget)}</span>
        </div>
        <p className="mt-0.5 font-mono text-xs text-neon/50">
          fixed {moneyExact(ft)} + flexible {moneyExact(vb)}
        </p>
        {(() => {
          const saved = Number(income || 0) - budget
          const ok = saved >= SAVINGS_GOAL
          return (
            <p className={`mt-1 font-mono text-xs font-medium ${ok ? 'text-neon' : 'text-blood'}`}>
              {ok
                ? `✓ saves ${moneyExact(saved)} — meets €${SAVINGS_GOAL} goal`
                : `✗ only saves ${moneyExact(saved)} — goal is €${SAVINGS_GOAL}`}
            </p>
          )
        })()}
      </div>

      <p className="mt-3 text-xs text-muted/70">
        Categories on the left share the flexible budget.
      </p>
    </div>
  )
}
