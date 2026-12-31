import { moneyExact, monthLabel, postedSchedule, upcomingSchedule, SEPARATE_ACCOUNTS } from '../lib/store'

const todayISO = () => new Date().toISOString().slice(0, 10)

function accountAccent(name) {
  if (name === 'Expatrio') return 'border-neon/40 text-neon'
  if (name === 'Deutsche Bank') return 'border-amber-400/40 text-amber-300'
  return 'border-line text-muted'
}

function ScheduleLine({ label, items, sign }) {
  if (items.length === 0) return null
  const total = items.reduce((s, i) => s + i.amount, 0)
  return (
    <p className="font-mono text-muted/80">
      {label}{' '}
      <span className={sign < 0 ? 'text-blood' : 'text-neon'}>
        {sign < 0 ? '−' : '+'}
        {moneyExact(total)}
      </span>
      <span className="text-muted/60"> · {items.map((i) => `${i.name} ${moneyExact(i.amount)}`).join(', ')}</span>
    </p>
  )
}

export default function AccountBalances({ accounts, expenses, fixed, month }) {
  const today = todayISO()

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {accounts.map((acc) => {
        const attributed = expenses.filter((e) => e.account === acc.name)
        // The snapshot already includes everything up to its own date, so
        // only expenses on or after that date may deduct from it.
        const manual = attributed
          .filter((e) => e.date >= acc.snapshot)
          .reduce((s, e) => s + e.amount, 0)
        const posted = postedSchedule(acc.snapshot, today, fixed).filter((p) => p.account === acc.name)
        const postedNet = posted.reduce((s, p) => s + p.direction * p.amount, 0)
        const balance = acc.start - manual + postedNet

        const separate = SEPARATE_ACCOUNTS.includes(acc.name)
        const separateSpend = separate ? attributed.reduce((s, e) => s + e.amount, 0) : 0

        const monthSpent = attributed
          .filter((e) => e.date.startsWith(month))
          .reduce((s, e) => s + e.amount, 0)

        const recurring = fixed
          .filter((f) => f.account === acc.name && !f.prepaid && f.day)
          .reduce((s, f) => s + Number(f.amount || 0), 0)
        const prepaid = fixed.filter((f) => f.account === acc.name && f.prepaid)
        const unscheduled = fixed.filter((f) => f.account === acc.name && !f.prepaid && !f.day)

        const upcoming = upcomingSchedule(today, fixed, 60).filter((u) => u.account === acc.name)
        const credits = upcoming.filter((u) => u.direction > 0)
        const debits = upcoming.filter((u) => u.direction < 0)

        const positive = balance >= 0

        return (
          <div
            key={acc.id}
            className="rounded-xl border border-line bg-panel p-5 shadow-[0_0_24px_rgba(0,255,65,0.04)]"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-term">
                {acc.name}
              </h2>
              <span className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${accountAccent(acc.name)}`}>
                {positive ? 'online' : 'overdrawn'}
              </span>
            </div>

            <p
              className={`mt-2 font-mono text-3xl font-bold tabular-nums ${
                positive ? 'text-neon glow-green' : 'text-blood glow-red'
              }`}
            >
              {moneyExact(balance)}
            </p>

            <div className="mt-2 space-y-0.5 text-xs text-muted">
              <p className="font-mono">
                {monthLabel(month)} spent: <span className="text-term">{moneyExact(monthSpent)}</span>
              </p>
              <p className="font-mono">
                snapshot {acc.snapshot} · start <span className="text-term">{moneyExact(acc.start)}</span>
                {manual > 0 && (
                  <>
                    {' '}· manual <span className="text-blood">−{moneyExact(manual)}</span>
                  </>
                )}
                {posted.length > 0 && (
                  <>
                    {' '}· scheduled{' '}
                    <span className={postedNet >= 0 ? 'text-neon' : 'text-blood'}>
                      {postedNet >= 0 ? '+' : '−'}
                      {moneyExact(Math.abs(postedNet))}
                    </span>
                  </>
                )}
              </p>

              <ScheduleLine label="posted since snapshot:" items={posted} sign={postedNet} />
              {separate && separateSpend > 0 && (
                <p className="font-mono text-muted/80">
                  spent on card{' '}
                  <span className="text-term">{moneyExact(separateSpend)}</span>
                  <span className="text-muted/60"> · tracked separately, outside the €992 budget</span>
                </p>
              )}
              <ScheduleLine label={`upcoming ${today} → ${addDays(today, 60)}:`} items={credits} sign={1} />
              <ScheduleLine label="" items={debits} sign={-1} />

              {recurring > 0 && (
                <p className="font-mono text-muted/80">
                  recurring fixed {moneyExact(recurring)}/mo → after:{' '}
                  <span className={balance - recurring >= 0 ? 'text-term' : 'text-blood'}>
                    {moneyExact(balance - recurring)}
                  </span>
                </p>
              )}
              {unscheduled.map((f) => (
                <p key={f.id} className="font-mono text-muted/70">
                  {f.name} {moneyExact(Number(f.amount || 0))} — budget only, not deducted
                </p>
              ))}
              {prepaid.map((f) => (
                <p key={f.id} className="font-mono text-neon/70">
                  {f.name}: {f.prepaid} — no monthly deduction
                </p>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const pad2 = (n) => String(n).padStart(2, '0')

function addDays(iso, n) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d + n)
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`
}
