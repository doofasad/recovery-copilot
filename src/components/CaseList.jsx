import { buildPlan } from '../engine/plan.js'
import { CASE_TYPES } from '../engine/classify.js'
import { diffDays, fmt, inr, toDate, today, urgency } from '../engine/dates.js'

function nextDeadline(plan, progress) {
  const open = plan.steps
    .filter((s) => !s.done && !progress?.steps?.[s.id] && s.due)
    .map((s) => ({ ...s, d: diffDays(today(), s.due) }))
    .sort((a, b) => a.d - b.d)
  return open[0] || null
}

export default function CaseList({ cases, onOpen, onNew }) {
  return (
    <>
      <section className="hero">
        <h1>Every fraud has a route. Most people find out which one too late.</h1>
        <p>
          Describe what happened. The app works out which dispute route fits, the evidence that route needs, and the date each
          right expires. Everything it relies on is a rule you can read.
        </p>
      </section>

      <div className="row" style={{ marginBottom: '1rem' }}>
        <button type="button" className="btn btn-primary" onClick={onNew}>
          Start a new case
        </button>
        <span className="small muted">{cases.length} cases on this device</span>
      </div>

      <div className="caselist">
        {cases.map((c) => {
          const plan = buildPlan(c.facts)
          const next = nextDeadline(plan, c.progress)
          const u = next ? urgency(next.due, false) : 'open'
          return (
            <button key={c.id} type="button" className="casecard" onClick={() => onOpen(c.id)}>
              <div>
                <div className="case-title">{c.label}</div>
                <div className="case-meta">
                  {CASE_TYPES[plan.code].title} &middot; {inr(c.facts.amount)} &middot; transaction{' '}
                  {c.facts.txnDate ? fmt(toDate(c.facts.txnDate)) : 'date not set'}
                </div>
              </div>
              <div className="case-right">
                {c.sample && <span className="pill pill-line">Sample</span>}
                {next ? (
                  <>
                    <span className={`pill ${u === 'overdue' ? 'pill-danger' : u === 'urgent' ? 'pill-warn' : 'pill-brand'}`}>
                      {next.d < 0 ? `${Math.abs(next.d)} days past` : next.d === 0 ? 'due today' : `${next.d} days left`}
                    </span>
                    <span className="case-next">{next.title}</span>
                  </>
                ) : (
                  <span className="pill pill-ok">No open deadline</span>
                )}
              </div>
            </button>
          )
        })}
      </div>

      <div className="card" style={{ marginTop: '1.4rem' }}>
        <div className="card-head">
          <div>
            <span className="eyebrow">How it works</span>
            <h2 style={{ marginTop: '.2rem' }}>Four decisions, in the order the rules make them</h2>
          </div>
        </div>
        <ol className="small" style={{ paddingLeft: '1.1rem', margin: 0, color: 'var(--ink-2)' }}>
          <li style={{ marginBottom: '.4rem' }}>
            <strong>Which kind of failure is this?</strong> A transaction you did not authorise, a seller who did not deliver, a
            duplicate, a wrong recipient, or a payment that failed and still debited you. Each has a different route.
          </li>
          <li style={{ marginBottom: '.4rem' }}>
            <strong>Which rule covers it?</strong> The RBI liability directions, the NPCI chargeback rules, the failed-transaction
            turnaround times, or the consumer route. Some depend on facts only you have, so the app asks for them.
          </li>
          <li style={{ marginBottom: '.4rem' }}>
            <strong>What does that rule need from you?</strong> A complaint number, a portal acknowledgement, an order number, a
            date. That becomes the evidence checklist.
          </li>
          <li>
            <strong>When does the right expire?</strong> Every route has a clock. The app counts the days and tells you what
            happens when one passes.
          </li>
        </ol>
        <div className="notice notice-brand" style={{ marginTop: '.9rem' }}>
          The three cases below are sample data with a fictional bank. Nothing here is a real person&apos;s account.
        </div>
      </div>
    </>
  )
}
