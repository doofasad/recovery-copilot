import { buildPlan } from '../engine/plan.js'
import { diffDays, fmt, inr, toDate, today } from '../engine/dates.js'

function nextDeadline(plan, progress) {
  const open = plan.steps
    .filter((s) => !s.done && !(progress && progress.steps && progress.steps[s.id]) && s.due)
    .map((s) => ({ ...s, d: diffDays(today(), s.due) }))
    .sort((a, b) => a.d - b.d)
  return open[0] || null
}

export default function Saved({ cases, onOpen, onNew, onSeed }) {
  return (
    <div className="screen">
      <h1 className="q-title">Your cases</h1>
      <p className="q-help">Saved on this device only. Nothing here is sent anywhere.</p>

      {cases.length === 0 ? (
        <div className="empty">
          <p>No cases yet.</p>
          <button type="button" className="btn btn-primary btn-block" onClick={onNew}>
            Start a new case
          </button>
        </div>
      ) : (
        <div className="caselist">
          {cases.map((c) => {
            const plan = buildPlan(c.facts)
            const next = nextDeadline(plan, c.progress)
            return (
              <button key={c.id} type="button" className="casecard" onClick={() => onOpen(c.id)}>
                <span className="case-title">{c.label || plan.meta.title}</span>
                <span className="case-meta">
                  {inr(c.facts.amount)} · {c.facts.txnDate ? fmt(toDate(c.facts.txnDate)) : 'date not set'}
                  {c.sample ? ' · example' : ''}
                </span>
                <span className="case-next">
                  {next
                    ? next.d < 0
                      ? `${Math.abs(next.d)} days late: ${next.title}`
                      : next.d === 0
                      ? `Due today: ${next.title}`
                      : `${next.d} days left: ${next.title}`
                    : 'Nothing open'}
                </span>
              </button>
            )
          })}
          <button type="button" className="btn btn-primary btn-block" onClick={onNew}>
            Start a new case
          </button>
        </div>
      )}

      {cases.length === 0 && (
        <button type="button" className="btn btn-block btn-quiet" onClick={onSeed}>
          Open three example cases
        </button>
      )}
    </div>
  )
}
