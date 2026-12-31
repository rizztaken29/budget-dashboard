import { useState } from 'react'
import { categoryColor, moneyExact, monthLabel, ACCOUNTS } from '../lib/store'

const SORTS = [
  { key: 'name', label: 'Name' },
  { key: 'amount', label: 'Amount' },
  { key: 'date', label: 'Date' },
]

const input =
  'rounded border border-line bg-black/40 px-3 py-1.5 text-sm text-term placeholder:text-muted/50 focus:border-neon focus:outline-none'

function AccountBadge({ account }) {
  if (!account) return <span className="text-muted/60">—</span>
  const cls =
    account === 'Expatrio'
      ? 'border-neon/40 text-neon'
      : 'border-amber-400/40 text-amber-300'
  return (
    <span className={`inline-flex rounded border px-2 py-0.5 font-mono text-[11px] ${cls}`}>
      {account}
    </span>
  )
}

export default function ExpenseTable({ expenses, month, onEdit, onDelete }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [account, setAccount] = useState('All')
  const [sort, setSort] = useState('date')
  const [asc, setAsc] = useState(false)

  let rows = expenses.filter((e) => e.date.startsWith(month))
  if (category !== 'All') rows = rows.filter((e) => e.category === category)
  if (account === 'none') rows = rows.filter((e) => !e.account)
  else if (account !== 'All') rows = rows.filter((e) => e.account === account)
  if (query.trim()) {
    const q = query.toLowerCase()
    rows = rows.filter(
      (e) => e.name.toLowerCase().includes(q) || (e.note || '').toLowerCase().includes(q),
    )
  }
  rows = [...rows].sort((a, b) => {
    const dir = asc ? 1 : -1
    if (sort === 'amount') return (a.amount - b.amount) * dir
    if (sort === 'name') return a.name.localeCompare(b.name) * dir
    return a.date.localeCompare(b.date) * dir
  })

  const categories = ['All', ...new Set(expenses.map((e) => e.category))]

  const toggleSort = (key) => {
    if (sort === key) setAsc((v) => !v)
    else {
      setSort(key)
      setAsc(key === 'name')
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-panel">
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
        <h2 className="mr-auto font-mono text-sm font-semibold uppercase tracking-[0.15em] text-neon">
          Expenses · {monthLabel(month)}
        </h2>
        <input
          className={input + ' w-40'}
          placeholder="Search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className={input}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          className={input}
          value={account}
          onChange={(e) => setAccount(e.target.value)}
        >
          <option value="All">All accounts</option>
          {ACCOUNTS.map((a) => (
            <option key={a}>{a}</option>
          ))}
          <option value="none">Not assigned</option>
        </select>
      </div>

      {rows.length === 0 ? (
        <p className="p-8 text-center font-mono text-sm text-muted">No expenses match this month.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-wider text-muted">
                {SORTS.map(({ key, label }) => (
                  <th
                    key={key}
                    className="cursor-pointer px-4 py-3 font-medium hover:text-neon"
                    onClick={() => toggleSort(key)}
                  >
                    {label} {sort === key ? (asc ? '↑' : '↓') : ''}
                  </th>
                ))}
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Account</th>
                <th className="px-4 py-3 font-medium">Note</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((e) => (
                <tr key={e.id} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3 text-term">{e.name}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-white">{moneyExact(e.amount)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{e.date}</td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
                      style={{
                        background: categoryColor(e.category) + '22',
                        color: categoryColor(e.category),
                      }}
                    >
                      {e.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <AccountBadge account={e.account} />
                  </td>
                  <td className="max-w-40 truncate px-4 py-3 text-muted/70">{e.note || '—'}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => onEdit(e)}
                      className="rounded px-2 py-1 text-neon hover:bg-neon/10"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(e.id)}
                      className="rounded px-2 py-1 text-blood hover:bg-blood/10"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
