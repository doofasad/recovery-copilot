import { useState } from 'react'
import { fmt, iso, toDate } from '../engine/dates.js'
import { buildIcs, downloadIcs } from '../lib/files.js'
import { useT } from '../i18n/index.js'

// The dates this case turns on, as a file the phone can add in one tap. One
// event for the next date the person has to act on, and one for the last day
// the escalation window is open, when the plan has computed it.

const LABELS = {
  'bank-complaint': 'dl.bankComplaint',
  cybercrime: 'dl.cybercrime',
  chargeback: 'dl.chargeback',
  'shadow-reversal': 'dl.shadow',
  'bank-decision': 'dl.decision',
  ombudsman: 'dl.ombudsman',
  wait: 'dl.wait',
  tat: 'dl.tat',
  compensation: 'dl.compensation',
  merchant: 'dl.merchant',
}

function eventsFor(plan, progress, t) {
  const marks = (progress && progress.steps) || {}
  const open = plan.steps.filter((s) => s.due && !s.done && !marks[s.id])
  const dated = [...open].sort((a, b) => a.due - b.due)
  const events = []
  const first = dated[0]
  if (first) {
    events.push({
      date: iso(first.due),
      title: t(LABELS[first.id] || 'dl.default'),
      description: t(`${first.k}.title`, first.p, first.title),
    })
  }
  const omb = dated.find((s) => s.id === 'ombudsman')
  if (omb && (!first || omb.due !== first.due)) {
    events.push({
      date: iso(omb.due),
      title: t('dl.ombudsman'),
      description: t(`${omb.k}.title`, omb.p, omb.title),
    })
  }
  return events
}

export default function CalReminder({ plan, progress }) {
  const { t } = useT()
  const [done, setDone] = useState(false)
  const events = eventsFor(plan, progress, t)

  if (!events.length) return null

  function add() {
    downloadIcs(buildIcs(events), 'recovery-copilot-dates.ics')
    setDone(true)
  }

  return (
    <div className="cal">
      <button type="button" className="btn btn-block cal-btn" onClick={add}>
        {t('act.cal')}
      </button>
      <p className="send-sub">
        {done
          ? t('act.calDone')
          : events
              .map((e) => `${e.title}: ${fmt(toDate(e.date))}`)
              .join(' · ')}
      </p>
    </div>
  )
}
