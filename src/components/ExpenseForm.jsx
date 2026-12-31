import { useState } from 'react'
import { CATEGORIES, ACCOUNTS, todayISO } from '../lib/store'

const empty = {
  name: '',
  amount: '',
  category: 'Netto',
  date: todayISO(),
  note: '',
  account: 'Deutsche Bank',
}

export default function ExpenseForm({ open, initial, onSave, onClose }) {
  const [form, setForm] = useState(() =>
    initial
      ? { ...empty, ...initial, account: initial.account ?? '' }
      : empty,
  )

  if (!open) return null

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !(Number(form.amount) > 0)) return
    onSave({
      ...form,
      name: form.name.trim(),
      amount: Number(form.amount),
    })
    setForm(empty)
  }

  const field =
    'w-full rounded border border-line bg-black/40 px-3 py-2 text-sm text-term placeholder:text-muted/50 focus:border-neon focus:outline-none'

  const label = 'mb-1 block font-mono text-[10px] uppercase tracking-wider text-muted'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-line bg-panel p-6 shadow-[0_0_40px_rgba(0,255,65,0.08)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-mono text-lg font-semibold uppercase tracking-wider text-neon">
          {initial ? 'Edit expense' : 'Add expense'}
        </h2>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <div>
            <label className={label}>Description</label>
            <input autoFocus className={field} placeholder="Groceries" value={form.name} onChange={set('name')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Amount (€)</label>
              <input
                type="number" min="0" step="0.01" required className={field}
                placeholder="0.00" value={form.amount} onChange={set('amount')}
              />
            </div>
            <div>
              <label className={label}>Date</label>
              <input type="date" required className={field} value={form.date} onChange={set('date')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Category</label>
              <select className={field} value={form.category} onChange={set('category')}>
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Account</label>
              <select className={field} value={form.account} onChange={set('account')}>
                <option value="">— not assigned</option>
                {ACCOUNTS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={label}>Note (optional)</label>
            <input className={field} placeholder="Weekly shop" value={form.note} onChange={set('note')} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button" onClick={onClose}
              className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-muted hover:bg-panel2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-neon px-4 py-2 text-sm font-semibold text-black hover:bg-neon-dim"
            >
              {initial ? 'Save changes' : 'Add expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
