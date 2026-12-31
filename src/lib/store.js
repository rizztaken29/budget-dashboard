import { useEffect, useState } from 'react'

export const CATEGORIES = [
  { name: 'Netto', color: '#f59e0b' },
  { name: 'Aldi', color: '#10b981' },
  { name: 'Mensa', color: '#0ea5e9' },
  { name: 'Coffee', color: '#8b5cf6' },
  { name: 'Groceries', color: '#14b8a6' },
  { name: 'Dining', color: '#ef4444' },
  { name: 'Shopping', color: '#ec4899' },
  { name: 'Laundry', color: '#6366f1' },
  { name: 'Entertainment', color: '#d946ef' },
  { name: 'Transport', color: '#06b6d4' },
  { name: 'Travel', color: '#fb923c' },
  { name: 'Health', color: '#84cc16' },
  { name: 'Bargeld', color: '#facc15' },
  { name: 'Block Account Setup', color: '#94a3b8' },
  { name: 'Other', color: '#64748b' },
]

export const categoryColor = (name) =>
  CATEGORIES.find((c) => c.name === name)?.color ?? '#64748b'

const eur = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})
const eurExact = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })

export const money = (n) => eur.format(n)
export const moneyExact = (n) => eurExact.format(n)

export const monthKey = (dateStr) => dateStr.slice(0, 7) // "2026-12"

export const monthLabel = (key) => {
  const [y, m] = key.split('-')
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-IE', {
    month: 'short',
    year: 'numeric',
  })
}

export const todayISO = () => new Date().toISOString().slice(0, 10)

// ── Budget model ────────────────────────────────────────────────
// income = fixed expenses + flexible budget + savings
// 992 − 402.64 fixed − 320 savings = 269 flexible
export const DEFAULT_INCOME = 992
export const SAVINGS_GOAL = 320
export const DEFAULT_VARIABLE_BUDGET = 269
export const DEFAULT_FIXED = [
  { id: 'fixed-rent', name: 'Rent', amount: 221, account: 'Expatrio', day: 9 },
  { id: 'fixed-mobile', name: 'Mobile', amount: 9.99, account: 'Expatrio', day: 21 },
  { id: 'fixed-health', name: 'Health insurance', amount: 146.29, account: 'Expatrio', day: 15 },
  { id: 'fixed-internet', name: 'Internet', amount: 7, account: 'Expatrio', prepaid: 'prepaid → mar (€49)' },
  { id: 'fixed-rundfunk', name: 'Rundfunk', amount: 18.36, account: 'Expatrio' },
]

// ── Accounts ────────────────────────────────────────────────────
// Balances are snapshots as of 2026-12-31; earlier expenses carry no
// account and therefore do not deduct from them. New expenses record
// which account they were paid from.
export const DEFAULT_ACCOUNTS = [
  { id: 'expatrio', name: 'Expatrio', start: 1827.67, snapshot: '2026-12-31' },
  { id: 'db', name: 'Deutsche Bank', start: 256.03, snapshot: '2026-12-31' },
  { id: 'blocked', name: 'Blocked account', start: 8008, snapshot: '2026-12-31' },
  { id: 'cash', name: 'Cash', start: 550, snapshot: '2026-09-28' },
  { id: 'forex', name: 'Forex card', start: 150.32, snapshot: '2026-11-25' },
]

export const ACCOUNTS = ['Expatrio', 'Deutsche Bank', 'Blocked account', 'Cash', 'Forex card']

// 1 EUR = 111 INR (fixed conversion the user specified)
export const INR_PER_EUR = 111
const inr = (v) => Math.round((v / INR_PER_EUR) * 100) / 100

// Total received from the blocked account to date: 4 × €992
// (M1 28.09, M2 24.10, M3 24.11, M4 24.12 — see Sperrkonto statement)
export const TOTAL_INCOME = 3968

// The forex card (NIYOX / DCB Bank, INR) is topped up by family transfers,
// not out of the €992. Anything paid from it is tracked SEPARATELY: it is
// excluded from the total-spent KPI and from the category caps, but still
// appears on the expense table and on the Forex card balance.
export const SEPARATE_ACCOUNTS = ['Forex card']
export const isSeparate = (e) => SEPARATE_ACCOUNTS.includes(e.account)
export const budgetExpenses = (list) => list.filter((e) => !isSeparate(e))

// ── Recurring schedule ─────────────────────────────────────────
// Fixed expenses with a `day` auto-post against account balances;
// SCHEDULE holds the non-fixed recurring events. Occurrences are
// computed from the balance snapshot date up to today — no state.
export const SCHEDULE = [
  { id: 'sched-income', name: 'Income', amount: 992, day: 25, account: 'Expatrio', direction: 1 },
  { id: 'sched-allow-out', name: 'Allowance → DB', amount: 320, day: 26, account: 'Expatrio', direction: -1 },
  { id: 'sched-allow-in', name: 'Allowance', amount: 320, day: 26, account: 'Deutsche Bank', direction: 1 },
  { id: 'sched-block-out', name: 'Payout → Expatrio', amount: 992, day: 24, account: 'Blocked account', direction: -1 },
  { id: 'sched-block-sub', name: 'Subscription', amount: 9, day: 10, account: 'Blocked account', direction: -1 },
]

const pad2 = (n) => String(n).padStart(2, '0')

const addDays = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d + n)
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`
}

function* occurrences(item, fromISO, toISO) {
  const [fy, fm] = fromISO.split('-').map(Number)
  const [ty, tm] = toISO.split('-').map(Number)
  let y = fy
  let m = fm
  while (y < ty || (y === ty && m <= tm)) {
    const dim = new Date(y, m, 0).getDate()
    const iso = `${y}-${pad2(m)}-${pad2(Math.min(item.day, dim))}`
    if (iso > fromISO && iso <= toISO) yield { ...item, date: iso }
    m += 1
    if (m > 12) {
      m = 1
      y += 1
    }
  }
}

const scheduledItems = (fixed) => [
  ...fixed
    .filter((f) => f.account && f.day && !f.prepaid)
    .map((f) => ({
      id: f.id,
      name: f.name,
      amount: Number(f.amount || 0),
      day: f.day,
      account: f.account,
      direction: -1,
    })),
  ...SCHEDULE,
]

// posted between snapshot (exclusive) and today (inclusive)
export const postedSchedule = (snapshot, today, fixed) =>
  scheduledItems(fixed).flatMap((item) => [...occurrences(item, snapshot, today)])

// occurrences after today, nearest first
export const upcomingSchedule = (today, fixed, days = 60) =>
  scheduledItems(fixed)
    .flatMap((item) => [...occurrences(item, today, addDays(today, days))])
    .sort((a, b) => a.date.localeCompare(b.date))

// Category caps derived from actual Nov + Dec 2026 spending,
// scaled proportionally to fit the €269 flexible bracket (sum = 269)
export const DEFAULT_BUDGETS = {
  Netto: 26,
  Aldi: 39,
  Mensa: 29,
  Coffee: 19,
  Groceries: 18,
  Dining: 29,
  Shopping: 64,
  Laundry: 3,
  Entertainment: 15,
  Transport: 16,
  Travel: 9,
  Health: 0,
  Other: 2,
  Bargeld: 0,
  'Block Account Setup': 0,
}

// ── Real data imported from bank statements ─────────────────────
// Kontoauszug 15.10–30.10.2026, 31.10–30.11.2026, plus December 2026
// card transactions. Debits only; internal transfers (monthly allowance,
// savings transfers) are not recorded as expenses. Every row counts
// against the flexible bracket.
function statementExpenses() {
  // [date, name, category, amount, note]
  const rows = [
    // October 2026 (statement 15.10–30.10)
    ['2026-10-28', 'ALDI NORD', 'Aldi', 13.5, ''],
    ['2026-10-29', 'REWE', 'Groceries', 3.38, ''],
    ['2026-10-29', 'TEDI Fil 6040', 'Shopping', 6.0, ''],
    ['2026-10-30', 'REWE', 'Groceries', 2.51, ''],
    // November 2026 (statement 31.10–30.11)
    ['2026-11-02', 'Yusuf Aydin', 'Dining', 7.0, ''],
    ['2026-11-03', 'Ascii coffee', 'Coffee', 2.0, 'SumUp Ascii Dresden'],
    ['2026-11-04', 'ALDI NORD', 'Aldi', 20.81, ''],
    ['2026-11-05', 'TEDI Fil 6040', 'Shopping', 1.0, ''],
    ['2026-11-05', 'DM Drogerie', 'Shopping', 5.65, ''],
    ['2026-11-06', 'ALDI NORD', 'Aldi', 9.06, ''],
    ['2026-11-06', 'Infotheke', 'Mensa', 10.0, ''],
    ['2026-11-09', 'REWE', 'Groceries', 1.19, ''],
    ['2026-11-10', 'Ascii coffee', 'Coffee', 2.5, 'SumUp Ascii Dresden'],
    ['2026-11-10', 'ALDI NORD', 'Aldi', 10.07, ''],
    ['2026-11-10', 'Welcome India', 'Dining', 38.4, ''],
    ['2026-11-11', 'Bäckerei Laube', 'Coffee', 2.25, ''],
    ['2026-11-12', 'DM Drogerie', 'Shopping', 6.5, ''],
    ['2026-11-16', 'Mensa Neue Mensa', 'Mensa', 10.0, ''],
    ['2026-11-17', 'Mietwasch (NYX)', 'Laundry', 2.4, 'washing machines'],
    ['2026-11-17', 'Ascii coffee', 'Coffee', 3.8, 'SumUp Ascii Dresden'],
    ['2026-11-17', 'ALDI NORD', 'Aldi', 4.97, ''],
    ['2026-11-17', 'Babos Doenerpoint', 'Dining', 7.5, ''],
    ['2026-11-17', 'ALDI NORD', 'Aldi', 9.52, ''],
    ['2026-11-17', 'TEDI Fil 6040', 'Shopping', 10.0, ''],
    ['2026-11-18', 'TEDI Fil 6040', 'Shopping', 7.55, ''],
    ['2026-11-19', 'Studentenwerk Dresden', 'Mensa', 4.28, ''],
    ['2026-11-19', 'Lidl', 'Groceries', 25.91, ''],
    ['2026-11-20', 'Glowing Rooms', 'Entertainment', 3.0, ''],
    ['2026-11-20', 'LOsteria', 'Dining', 16.45, ''],
    ['2026-11-24', 'Amazon', 'Shopping', 48.78, 'SEPA transfer to Jeet Vyas, ref "Amazon"'],
    ['2026-11-24', 'SLUB café (BIB-Lounge)', 'Coffee', 5.0, ''],
    ['2026-11-24', "McDonald's", 'Dining', 5.99, ''],
    ['2026-11-24', 'Shamrock Irish Pub', 'Dining', 6.2, ''],
    ['2026-11-24', 'Zalando', 'Shopping', 22.89, ''],
    ['2026-11-26', 'Mensa Neue Mensa Café', 'Mensa', 5.0, ''],
    ['2026-11-27', 'ALDI NORD', 'Aldi', 7.38, ''],
    ['2026-11-30', 'Mensa Neue Mensa', 'Mensa', 15.0, ''],
    // December 2026 (card tracker)
    ['2026-12-01', 'Barneby – Die Spielebar', 'Entertainment', 12.5, 'board game bar'],
    ['2026-12-01', 'BUR Dresden', 'Other', 5.5, 'unknown vendor – recategorise if needed'],
    ['2026-12-01', 'Ascii coffee', 'Coffee', 2.3, 'SumUp Ascii Dresden'],
    ['2026-12-01', 'Primark', 'Shopping', 5.0, ''],
    ['2026-12-01', 'ALDI NORD', 'Aldi', 7.33, ''],
    ['2026-12-01', 'Mietwasch (NYX)', 'Laundry', 2.4, 'washing machines'],
    ['2026-12-01', 'REWE', 'Groceries', 2.56, ''],
    ['2026-12-01', 'Mietwasch (NYX)', 'Laundry', 2.4, 'washing machines'],
    ['2026-12-04', 'Coat rack (Biray aktay)', 'Shopping', 10.5, 'SEPA payment, purpose: coat rack'],
    ['2026-12-04', 'REWE', 'Groceries', 6.27, ''],
    ['2026-12-04', 'H&M (HM.COM)', 'Shopping', 11.47, ''],
    ['2026-12-04', 'Cafeteria Zebradiele', 'Mensa', 5.0, ''],
    ['2026-12-04', 'Studentenwerk Dresden', 'Mensa', 3.71, ''],
    ['2026-12-04', 'Netto', 'Netto', 20.44, ''],
    ['2026-12-07', 'SLUB café (BIB-Lounge)', 'Coffee', 5.0, ''],
    ['2026-12-08', 'Netto', 'Netto', 14.55, ''],
    ['2026-12-08', 'Babos Doenerpoint', 'Dining', 4.0, ''],
    ['2026-12-08', 'Schlitschuerverleih', 'Entertainment', 6.0, 'ice skate rental'],
    ['2026-12-08', 'Cafeteria Zebradiele', 'Mensa', 20.0, ''],
    ['2026-12-08', 'Joynext Arena', 'Entertainment', 8.0, ''],
    ['2026-12-11', 'ALDI NORD', 'Aldi', 11.43, ''],
    ['2026-12-14', 'SLUB café (BIB-Lounge)', 'Coffee', 20.0, ''],
    ['2026-12-14', 'Studentenwerk Dresden', 'Mensa', 2.78, ''],
    ['2026-12-15', 'Ascii coffee', 'Coffee', 2.0, 'SumUp Ascii Dresden'],
    ['2026-12-15', 'ALDI NORD', 'Aldi', 4.71, ''],
    ['2026-12-15', 'DM Drogerie', 'Shopping', 4.25, ''],
    ['2026-12-15', 'Mietwasch (NYX)', 'Laundry', 2.4, 'washing machines'],
    ['2026-12-16', 'Studentenwerk Dresden', 'Mensa', 3.97, ''],
    ['2026-12-16', 'TEDI Fil 6040', 'Shopping', 4.55, ''],
    ['2026-12-18', 'Studentenwerk Dresden', 'Mensa', 3.85, ''],
    ['2026-12-18', 'Studentenwerk Dresden', 'Mensa', 2.0, ''],
    ['2026-12-18', 'ALDI NORD', 'Aldi', 27.85, ''],
    ['2026-12-22', 'Infotheke', 'Mensa', 10.0, ''],
    ['2026-12-22', 'Mein Kaffeegen', 'Coffee', 11.5, 'SumUp'],
    ['2026-12-22', 'Barneby – Die Spielebar', 'Entertainment', 7.5, 'board game bar'],
    ['2026-12-22', 'Rossmann', 'Shopping', 11.06, ''],
    ['2026-12-22', 'Netto', 'Netto', 12.66, ''],
    ['2026-12-23', 'MINIMARKET 01 (Praha)', 'Groceries', 19.06, 'Prague trip'],
    ['2026-12-23', 'PIDLitacka jizdne (Praha)', 'Transport', 7.22, 'Prague transit'],
    ['2026-12-23', 'Satyam indicka kuchyne (Praha)', 'Dining', 10.0, 'Prague trip'],
    ['2026-12-23', 'Cafe Element Karlin (Praha)', 'Coffee', 5.14, 'Prague trip'],
    ['2026-12-23', 'mini market (Praha)', 'Groceries', 3.01, 'Prague trip'],
    ['2026-12-24', 'PIDLitacka jizdne (Praha)', 'Transport', 2.97, 'Prague transit'],
    ['2026-12-28', 'ALDI NORD', 'Aldi', 13.58, ''],
    ['2026-12-30', 'KiK', 'Shopping', 4.97, ''],
    ['2026-12-30', 'Netto', 'Netto', 37.44, ''],
    ['2026-12-14', 'Doomsday', 'Entertainment', 13.0, 'recategorise if needed'],
    ['2026-12-19', 'Flixbus', 'Transport', 43.37, ''],
    ['2026-12-21', 'Gift for Anoli', 'Shopping', 17.73, 'anoli gift'],
    ['2026-12-22', 'Prague hostel', 'Travel', 28.0, 'Prague trip'],
    ['2026-12-26', 'Dumbbell set', 'Shopping', 35.0, 'fitness gear'],
    // Blocked account (Sperrkonto) fees — UniCredit statement, balance
    // 8008 @ 31.12.2026 already nets these out, so they carry NO account
    // and never deduct from the balance card. They count as expenditure.
    ['2026-08-11', 'One-off onboarding payment', 'Block Account Setup', 119.0, 'Sperrkonto GPX588812250', ''],
    ['2026-09-10', 'Subscription fee', 'Block Account Setup', 9.0, 'Sperrkonto', ''],
    ['2026-09-28', 'Expatrio Exc', 'Block Account Setup', 100.0, 'Sperrkonto', ''],
    ['2026-10-10', 'Subscription fee', 'Block Account Setup', 9.0, 'Sperrkonto', ''],
    ['2026-11-10', 'Subscription fee', 'Block Account Setup', 9.0, 'Sperrkonto', ''],
    ['2026-12-10', 'Subscription fee', 'Block Account Setup', 9.0, 'Sperrkonto', ''],
    // Cash: €550 on arrival 28.09 → €110 left on 31.12 = €440 used.
    // Single entry, dated at arrival so it stays out of December.
    ['2026-09-28', 'Cash used since arrival', 'Bargeld', 440.0, '550 on 28.09 → 110 left on 31.12', 'Cash'],
    // ── Forex card (NIYOX / DCB Bank, acct 08014600022796) ─────
    // Statement 09.09–25.11.2026, 1 EUR = 111 INR. Every row verified
    // against the printed balance column: total debits Rs 56,737.05,
    // less refunds/reversals = Rs 54,226.28 = €488.54.
    // Excluded: Rs 61,701 card loading + top-ups + Rs 15 interest (not
    // spending), 3× NEU'LH VS/REV pairs (net 0) and the fully refunded
    // ALDI 02.10 (Rs 1,541.59 back via VCR Rs 1,284.66 + TCS Rs 256.93).
    // Account 'Forex card' ⇒ tracked separately from the €992 budget.
    ['2026-09-28', 'DB Vertrieb/GmbH', 'Transport', 3.55, 'DB ticket - Rs 394.25', 'Forex card'],
    ['2026-09-28', 'MUC Airport/Gastro', 'Dining', 4.05, 'Munich airport food court - Rs 449.00', 'Forex card'],
    ['2026-09-28', 'MUC Airport/Gastro', 'Dining', 6.12, 'Munich airport food court - Rs 678.98', 'Forex card'],
    ['2026-09-28', 'REWE Domini/ue Muelle', 'Groceries', 6.57, 'REWE - Rs 729.36', 'Forex card'],
    ['2026-09-29', 'DB Vertrieb/GmbH', 'Transport', 3.55, 'DB ticket - Rs 393.72', 'Forex card'],
    ['2026-09-29', 'DB Vertrieb/GmbH', 'Transport', 3.55, 'DB ticket - Rs 393.72', 'Forex card'],
    ['2026-09-29', 'DB Vertrieb/GmbH', 'Transport', 9.36, 'DB ticket - Rs 1,038.99', 'Forex card'],
    ['2026-09-29', 'DM DROGERIE', 'Shopping', 10.44, 'dm drogerie - Rs 1,159.29', 'Forex card'],
    ['2026-09-29', 'SumUp *PatrickLiebig', 'Coffee', 15.76, 'SumUp merchant - Rs 1,749.88', 'Forex card'],
    ['2026-09-30', 'DB Vertrieb/GmbH', 'Transport', 4.26, 'DB ticket - Rs 472.76', 'Forex card'],
    ['2026-09-30', 'ALDI Nord', 'Aldi', 8.46, 'Aldi - Rs 938.97', 'Forex card'],
    ['2026-09-30', 'REWE Domini/ue Muelle', 'Groceries', 11.94, 'REWE - Rs 1,325.28', 'Forex card'],
    ['2026-09-30', 'TEDI Fil 6/40', 'Shopping', 31.65, 'Tedi - Rs 3,512.92', 'Forex card'],
    ['2026-10-01', 'PRIMARK DRE/DEN', 'Shopping', 57.88, 'Primark Dresden - Rs 6,424.58', 'Forex card'],
    ['2026-10-03', 'NYX*PCMietw/schGmbH', 'Laundry', 3.53, 'washing machines, 16.7% cashback credited back Nov - Rs 391.46', 'Forex card'],
    ['2026-10-03', 'Jann Bauermeister', 'Dining', 6.11, 'Rs 678.53', 'Forex card'],
    ['2026-10-05', 'EDEKA Zscharn', 'Groceries', 2.27, 'EDEKA - Rs 251.84', 'Forex card'],
    ['2026-10-05', 'REWE Domini/ue Muelle', 'Groceries', 18.47, 'REWE - Rs 2,049.95', 'Forex card'],
    ['2026-10-06', 'EDK*Haferker Stores', 'Coffee', 5.75, 'bakery - Rs 638.09', 'Forex card'],
    ['2026-10-06', 'ALDI Nord', 'Aldi', 10.51, 'Aldi - Rs 1,166.78', 'Forex card'],
    ['2026-10-06', 'TEDI Fil 6/40', 'Shopping', 20.82, 'Tedi - Rs 2,311.42', 'Forex card'],
    ['2026-10-07', '3A06 Dresden-Altstadt', 'Groceries', 6.62, '3A06 Dresden-Altstadt - Rs 734.93', 'Forex card'],
    ['2026-10-09', 'Mensa Neue', 'Mensa', 23.5, 'Mensa - Rs 2,608.76', 'Forex card'],
    ['2026-10-10', 'ALDI Nord', 'Aldi', 27.1, 'Aldi - Rs 3,007.94', 'Forex card'],
    ['2026-10-10', 'REWE Domini/ue Muelle', 'Groceries', 11.21, 'REWE - Rs 1,244.71', 'Forex card'],
    ['2026-10-11', 'NYX*PCMietw/schGmbH', 'Laundry', 3.53, 'washing machines, 16.7% cashback credited back Nov - Rs 391.84', 'Forex card'],
    ['2026-10-13', '3A06 Dresden-Altstadt', 'Groceries', 24.37, '3A06 Dresden-Altstadt - Rs 2,705.20', 'Forex card'],
    ['2026-10-13', 'REWE Domini/ue Muelle', 'Groceries', 1.97, 'REWE - Rs 218.44', 'Forex card'],
    ['2026-10-14', '3A06 Dresden-Altstadt', 'Groceries', 15.35, '3A06 Dresden-Altstadt - Rs 1,703.95', 'Forex card'],
    ['2026-10-14', 'DM DROGERIE', 'Shopping', 5.78, 'dm drogerie - Rs 641.06', 'Forex card'],
    ['2026-10-14', 'Saigon Miniarkt', 'Groceries', 15.89, 'Saigon minimarket - Rs 1,764.20', 'Forex card'],
    ['2026-10-14', 'TEDI', 'Shopping', 2.31, 'Tedi - Rs 256.43', 'Forex card'],
    ['2026-10-17', 'ALDI Nord', 'Aldi', 50.7, 'Aldi - Rs 5,627.77', 'Forex card'],
    ['2026-10-20', 'Cafeteria Zbradiele', 'Mensa', 2.37, 'Rs 262.54', 'Forex card'],
    ['2026-10-21', 'ALDI Nord', 'Aldi', 2.59, 'Aldi - Rs 287.51', 'Forex card'],
    ['2026-10-21', 'Mensa Neue', 'Mensa', 23.13, 'Mensa - Rs 2,566.98', 'Forex card'],
    ['2026-10-23', 'TEDI Fil 6/40', 'Shopping', 3.47, 'Tedi - Rs 384.78', 'Forex card'],
    ['2026-10-24', 'NYX*PCMietw/schGmbH', 'Laundry', 3.46, 'washing machines, 16.7% cashback credited back Nov - Rs 384.10', 'Forex card'],
    ['2026-10-24', 'ALN 48 GmbH', 'Entertainment', 5.42, 'late-night venue 00:49 / 01:45 - recategorise if needed - Rs 601.75', 'Forex card'],
    ['2026-10-24', 'REWE Domini/ue Muelle', 'Groceries', 10.9, 'REWE - Rs 1,209.90', 'Forex card'],
    ['2026-10-25', 'ALN 48 GmbH', 'Entertainment', 4.27, 'late-night venue 00:49 / 01:45 - recategorise if needed - Rs 473.72', 'Forex card'],
  ]
  return rows.map(([date, name, category, amount, note, account = ''], i) => ({
    id: `db-${i}`,
    name,
    category,
    amount,
    date,
    note,
    account,
  }))
}

// ── Persistence ─────────────────────────────────────────────────
const K = {
  // v11: forex card transaction import (41 rows)
  expenses: 'budget-dashboard.v11.expenses',
  budgets: 'budget-dashboard.v7.budgets',
  income: 'budget-dashboard.v7.income',
  variable: 'budget-dashboard.v7.variable',
  fixed: 'budget-dashboard.v9.fixed',
  accounts: 'budget-dashboard.v11.accounts',
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => load(key, fallback))
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignore quota errors */
    }
  }, [key, value])
  return [value, setValue]
}

export const useExpenses = () => useStoredState(K.expenses, statementExpenses())
export const useBudgets = () => useStoredState(K.budgets, DEFAULT_BUDGETS)
export const useFixed = () => useStoredState(K.fixed, DEFAULT_FIXED)
export const useIncome = () => useStoredState(K.income, DEFAULT_INCOME)
export const useVariableBudget = () => useStoredState(K.variable, DEFAULT_VARIABLE_BUDGET)
export const useAccounts = () => useStoredState(K.accounts, DEFAULT_ACCOUNTS)

export const fixedTotal = (fixed) =>
  fixed.reduce((s, f) => s + Number(f.amount || 0), 0)
