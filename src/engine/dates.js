// All dates here are local calendar dates. No time zones: a deadline in these
// rules is a date, not an instant.

export function toDate(s) {
  if (!s) return null
  if (s instanceof Date) return s
  const [y, m, d] = s.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

export function iso(d) {
  if (!d) return ''
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function fmtShort(d) {
  if (!d) return ''
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

export function fmt(d) {
  if (!d) return '\u2014'
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function today() {
  const n = new Date()
  return new Date(n.getFullYear(), n.getMonth(), n.getDate())
}

export function addDays(d, n) {
  const c = new Date(d.getTime())
  c.setDate(c.getDate() + n)
  return c
}

// Working days per the customer's home branch. Weekends only: public holidays
// are not modelled, so the real deadline can be later than the one shown.
export function addWorkingDays(d, n) {
  let c = new Date(d.getTime())
  let left = n
  while (left > 0) {
    c = addDays(c, 1)
    const day = c.getDay()
    if (day !== 0 && day !== 6) left -= 1
  }
  return c
}

export function diffDays(from, to) {
  if (!from || !to) return null
  return Math.round((to.getTime() - from.getTime()) / 86400000)
}

export function relative(days) {
  if (days === null || days === undefined) return ''
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  if (days === -1) return 'yesterday'
  if (days > 1) return `in ${days} days`
  return `${Math.abs(days)} days ago`
}

export function dueLabel(due) {
  if (!due) return 'No fixed deadline'
  const d = diffDays(today(), due)
  if (d < 0) return `${fmt(due)} - ${Math.abs(d)} days past`
  if (d === 0) return `${fmt(due)} - today`
  return `${fmt(due)} - ${d} ${d === 1 ? 'day' : 'days'} left`
}

export function urgency(due, done) {
  if (done) return 'done'
  if (!due) return 'open'
  const d = diffDays(today(), due)
  if (d < 0) return 'overdue'
  if (d <= 3) return 'urgent'
  return 'open'
}

export function inr(n) {
  const v = Number(n)
  if (!Number.isFinite(v) || v <= 0) return '\u20b9\u2014'
  return '\u20b9' + v.toLocaleString('en-IN', { maximumFractionDigits: 0 })
}
