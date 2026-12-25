// Two small files the phone can act on: a mail draft and a calendar file.
// Both are built in the browser. Nothing is sent anywhere from here.

export function mailtoHref(email, subject, body) {
  const q = []
  if (subject) q.push('subject=' + encodeURIComponent(subject))
  if (body) q.push('body=' + encodeURIComponent(body))
  return 'mailto:' + (email || '') + (q.length ? '?' + q.join('&') : '')
}

export function subjectOf(letter) {
  const m = String(letter || '').match(/^Subject:\s*(.+)$/m)
  return m ? m[1].trim() : 'Complaint about a fraudulent transaction'
}

// ---------- calendar ----------

function pad(n) {
  return String(n).padStart(2, '0')
}

function compact(isoDate) {
  return isoDate.replace(/-/g, '')
}

function plusOne(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number)
  const dt = new Date(y, m - 1, d + 1)
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`
}

function esc(s) {
  return String(s || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

function fold(line) {
  // RFC 5545 wants lines under 75 octets, not characters, and Tamil and Hindi
  // are three bytes a letter. Fold at a space where there is one so a word is
  // never cut in half.
  const bytes = (str) => new TextEncoder().encode(str).length
  if (bytes(line) <= 74) return line
  const out = []
  let rest = line
  while (bytes(rest) > 74) {
    let cut = 0
    let acc = ''
    for (const ch of rest) {
      if (bytes(acc + ch) > 72) break
      acc += ch
      cut += ch.length
    }
    const space = acc.lastIndexOf(' ')
    if (space > 20) cut = space
    out.push(rest.slice(0, cut).trimEnd())
    rest = rest.slice(cut).trimStart()
  }
  if (rest) out.push(rest)
  return out.map((l, i) => (i === 0 ? l : ' ' + l)).join('\r\n')
}

export function buildIcs(events, prodId = 'Recovery Copilot') {
  const stamp =
    new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '') || '20260101T000000Z'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//' + prodId + '//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ]
  events.forEach((e, i) => {
    const uid = `${compact(e.date)}-${i}-recovery@recovery-copilot`
    lines.push('BEGIN:VEVENT')
    lines.push('UID:' + uid)
    lines.push('DTSTAMP:' + stamp)
    lines.push('DTSTART;VALUE=DATE:' + compact(e.date))
    lines.push('DTEND;VALUE=DATE:' + compact(plusOne(e.date)))
    lines.push(fold('SUMMARY:' + esc(e.title)))
    if (e.description) lines.push(fold('DESCRIPTION:' + esc(e.description)))
    lines.push('TRANSP:TRANSPARENT')
    // A reminder two days before, so the date is not discovered on the day.
    lines.push('BEGIN:VALARM')
    lines.push('TRIGGER:-P2D')
    lines.push('ACTION:DISPLAY')
    lines.push(fold('DESCRIPTION:' + esc(e.title)))
    lines.push('END:VALARM')
    lines.push('END:VEVENT')
  })
  lines.push('END:VCALENDAR')
  return lines.join('\r\n') + '\r\n'
}

export function downloadIcs(text, filename = 'recovery-deadlines.ics') {
  const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
