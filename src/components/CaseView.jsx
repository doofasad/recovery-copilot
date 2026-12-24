import { useMemo, useState } from 'react'
import CopyButton from './CopyButton.jsx'
import Intake from './Intake.jsx'
import { RULES, DISCLAIMER } from '../engine/rules.js'
import { buildPlan } from '../engine/plan.js'
import { diffDays, dueLabel, fmt, inr, toDate, today, urgency } from '../engine/dates.js'

const TABS = [
  { id: 'route', label: 'Route' },
  { id: 'clock', label: 'Clock' },
  { id: 'letter', label: 'Complaint text' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'facts', label: 'Facts' },
]

export default function CaseView({ item, tab, onTab, onBack, onDelete, onProgress, onSaveFacts }) {
  const facts = item.facts
  const plan = useMemo(() => buildPlan(facts), [facts])
  const progress = item.progress || { steps: {}, checklist: {} }
  const [letterTab, setLetterTab] = useState('bank')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const isDone = (s) => s.done || !!progress.steps[s.id]
  const openSteps = plan.steps.filter((s) => !isDone(s))
  const nextStep = openSteps.filter((s) => s.due).sort((a, b) => a.due - b.due)[0]

  if (tab === 'facts') {
    return (
      <Intake
        initial={facts}
        onSave={(next) => {
          onSaveFacts(next)
          onTab('route')
        }}
        onCancel={() => onTab('route')}
      />
    )
  }

  const letterText = plan.letters[letterTab]
  const gaps = Array.from(new Set((letterText.match(/\[[^\]]{2,80}\]/g) || [])))

  return (
    <>
      <div className="row" style={{ marginBottom: '.9rem' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
          &larr; All cases
        </button>
        {item.sample && <span className="pill pill-line">Sample data</span>}
        <span className="grow" />
        {confirmDelete ? (
          <span className="row">
            <span className="small muted">Delete this case?</span>
            <button type="button" className="btn btn-sm" onClick={onDelete} style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
              Delete
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmDelete(false)}>
              Keep
            </button>
          </span>
        ) : (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmDelete(true)}>
            Delete
          </button>
        )}
      </div>

      <div className="result-banner" style={{ marginBottom: '1rem' }}>
        <span className="code">{facts.utr ? `Txn ref ${facts.utr}` : 'Transaction reference not given'}</span>
        <h2>{plan.meta.title}</h2>
        <div className="row">
          <span className="pill pill-brand">{inr(facts.amount)}</span>
          <span className="pill pill-line">
            {facts.txnDate ? `Debited ${fmt(toDate(facts.txnDate))}` : 'Date not set'}
          </span>
          <span className="pill pill-line">
            {plan.regime === '2026' ? 'Framework from 1 Jan 2027' : 'Framework in force to 31 Dec 2026'}
          </span>
          <span className={`pill ${plan.meta.confidence === 'check' ? 'pill-warn' : 'pill-ok'}`}>
            {plan.meta.confidence === 'check'
              ? 'Check the classification'
              : plan.meta.confidence === 'high'
              ? 'Confident classification'
              : 'Partial classification'}
          </span>
        </div>
        <p className="small" style={{ marginTop: '.35rem', color: 'var(--ink-2)' }}>
          {plan.meta.blurb}
        </p>
        {nextStep && (
          <p className="small" style={{ marginTop: '.15rem' }}>
            <strong>Next:</strong> {nextStep.title} &middot; {dueLabel(nextStep.due)}
          </p>
        )}
      </div>

      <div className="tabbar" role="tablist" aria-label="Case sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`tab ${tab === t.id ? 'on' : ''}`}
            onClick={() => onTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'route' && (
        <RouteTab plan={plan} progress={progress} onProgress={onProgress} onTab={onTab} isDone={isDone} />
      )}
      {tab === 'clock' && <ClockTab plan={plan} facts={facts} progress={progress} isDone={isDone} />}
      {tab === 'letter' && (
        <div className="card">
          <div className="card-head">
            <div>
              <span className="eyebrow">Ready to send</span>
              <h2 style={{ marginTop: '.2rem' }}>The words, filled in with this case</h2>
            </div>
          </div>
          <div className="tabbar" role="tablist" aria-label="Which complaint">
            {[
              { id: 'bank', label: 'To the bank' },
              { id: 'ncrp', label: 'Cybercrime summary' },
              { id: 'ombudsman', label: 'Ombudsman' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={letterTab === t.id}
                className={`tab ${letterTab === t.id ? 'on' : ''}`}
                onClick={() => setLetterTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="letter-tools">
            <CopyButton text={letterText} label="Copy the text" className="btn btn-primary btn-sm" />
            <button type="button" className="btn btn-sm" onClick={() => window.print()}>
              Print
            </button>
            <span className="small muted" style={{ alignSelf: 'center' }}>
              {letterText.split(/\s+/).length} words
            </span>
          </div>

          <pre className="letter" aria-label="Complaint text">
            {letterText}
          </pre>

          {gaps.length > 0 && (
            <div className="notice notice-warn" style={{ marginTop: '.8rem' }}>
              <strong>{gaps.length} facts are still missing.</strong> Everything in square brackets is a gap the app will not
              invent. Fill these before you send it:
              <span className="gap-list">
                {gaps.map((g) => (
                  <span key={g} className="pill pill-line mono">
                    {g}
                  </span>
                ))}
              </span>
            </div>
          )}

          <p className="small muted" style={{ marginTop: '.7rem' }}>
            {DISCLAIMER}
          </p>
        </div>
      )}
      {tab === 'evidence' && <EvidenceTab plan={plan} progress={progress} onProgress={onProgress} />}
    </>
  )
}

function RouteTab({ plan, progress, onProgress, onTab, isDone }) {
  return (
    <>
      {plan.liability && (
        <div className={`card`} style={{ borderLeft: `4px solid var(--${plan.liability.tone === 'ok' ? 'ok' : plan.liability.tone === 'danger' ? 'danger' : 'accent'})` }}>
          <span className="eyebrow">What the rules say about who pays</span>
          <h2 style={{ marginTop: '.25rem' }}>{plan.liability.title}</h2>
          <ul className="small" style={{ margin: '.6rem 0 0', paddingLeft: '1.1rem', color: 'var(--ink-2)' }}>
            {plan.liability.lines.map((l, i) => (
              <li key={i} style={{ marginBottom: '.3rem' }}>
                {l}
              </li>
            ))}
          </ul>
          {plan.liability.assumption && (
            <div className="notice notice-warn" style={{ marginTop: '.7rem' }}>
              {plan.liability.assumption}{' '}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => onTab('facts')}>
                Add the alert date
              </button>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <div className="card-head">
          <div>
            <span className="eyebrow">The route, in order</span>
            <h2 style={{ marginTop: '.2rem' }}>
              {plan.steps.length} steps &middot; {plan.steps.filter((s) => !isDone(s)).length} still open
            </h2>
          </div>
        </div>
        <ol className="steps">
          {plan.steps.map((s, i) => {
            const done = isDone(s)
            const u = urgency(s.due, done)
            return (
              <li key={s.id} className={`step ${u}`}>
                <span className="step-num" aria-hidden="true">
                  {done ? '\u2713' : i + 1}
                </span>
                <div className="step-body">
                  <div className="step-title">
                    {s.title}
                    <span className="step-actor">{s.actor}</span>
                    {s.optional && <span className="pill pill-line">Conditional</span>}
                  </div>
                  <p className="step-text">{s.detail}</p>
                  <div className="step-meta">
                    {s.due ? (
                      <span className={`pill ${u === 'overdue' ? 'pill-danger' : u === 'urgent' ? 'pill-warn' : u === 'done' ? 'pill-ok' : 'pill-line'}`}>
                        {dueLabel(s.due)}
                      </span>
                    ) : (
                      <span className="pill pill-line">No fixed deadline</span>
                    )}
                    {s.note && <span className="step-src">{s.note}</span>}
                  </div>
                  {s.missed && (
                    <p className="step-src" style={{ marginTop: '.35rem' }}>
                      <strong>If it passes:</strong> {s.missed}
                    </p>
                  )}
                  <div className="row" style={{ marginTop: '.5rem' }}>
                    <label className="small" style={{ display: 'inline-flex', gap: '.4rem', alignItems: 'center', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={(e) => onProgress({ steps: { [s.id]: e.target.checked } })}
                      />
                      Mark as done
                    </label>
                    {s.ruleId && (
                      <a className="step-src" href={RULES[s.ruleId].url} target="_blank" rel="noreferrer noopener">
                        {RULES[s.ruleId].issuer}: {RULES[s.ruleId].ref.split(',')[0]}
                      </a>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="card">
        <span className="eyebrow">Rules used for this route</span>
        <ul className="small" style={{ margin: '.5rem 0 0', paddingLeft: '1.1rem' }}>
          {plan.sources.map((id) => (
            <li key={id} style={{ marginBottom: '.35rem' }}>
              <a href={RULES[id].url} target="_blank" rel="noreferrer noopener">
                {RULES[id].title}
              </a>
              <span className="muted"> &middot; {RULES[id].ref}</span>
              {RULES[id].confidence === 'uncertain' && <span className="pill pill-warn" style={{ marginLeft: '.4rem' }}>uncertain</span>}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

function ClockTab({ plan, facts, progress, isDone }) {
  const t = today()
  const txn = toDate(facts.txnDate)
  const reported = facts.reportDate ? toDate(facts.reportDate) : null
  const dated = plan.steps.filter((s) => s.due)

  return (
    <>
      <div className="card">
        <div className="card-head">
          <div>
            <span className="eyebrow">Where the clock stands</span>
            <h2 style={{ marginTop: '.2rem' }}>Every deadline this case has</h2>
          </div>
        </div>
        <div className="grid-3" style={{ marginBottom: '1rem' }}>
          <div>
            <div className="eyebrow">Since the transaction</div>
            <div className="num" style={{ fontSize: '1.7rem', fontWeight: 640 }}>
              {txn ? diffDays(txn, t) : '\u2014'} <span className="small muted">days</span>
            </div>
            <div className="tiny muted">{txn ? fmt(txn) : 'date not set'}</div>
          </div>
          <div>
            <div className="eyebrow">Since the bank complaint</div>
            <div className="num" style={{ fontSize: '1.7rem', fontWeight: 640 }}>
              {reported ? diffDays(reported, t) : '\u2014'} <span className="small muted">days</span>
            </div>
            <div className="tiny muted">{reported ? fmt(reported) : 'not registered yet'}</div>
          </div>
          <div>
            <div className="eyebrow">Next deadline</div>
            <div className="num" style={{ fontSize: '1.7rem', fontWeight: 640 }}>
              {nextCount(plan, progress)}
            </div>
            <div className="tiny muted">{nextLabel(plan, progress)}</div>
          </div>
        </div>

        <div className="clock">
          {dated.map((s) => {
            const done = isDone(s)
            const total = txn ? Math.max(1, diffDays(txn, s.due)) : 1
            const gone = txn ? Math.min(total, Math.max(0, diffDays(txn, t))) : 0
            const pct = Math.round((gone / total) * 100)
            const u = urgency(s.due, done)
            return (
              <div key={s.id} className="clock-row">
                <span className="clock-label">
                  {s.title} <span className="step-actor">{s.actor}</span>
                </span>
                <span className={`num small ${u === 'overdue' ? '' : 'muted'}`} style={u === 'overdue' ? { color: 'var(--danger)', fontWeight: 620 } : undefined}>
                  {done ? 'done' : dueLabel(s.due)}
                </span>
                <div className="bar">
                  <span
                    className={done ? 'ok' : u === 'overdue' ? 'danger' : u === 'urgent' ? 'warn' : ''}
                    style={{ width: `${done ? 100 : pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="card">
        <span className="eyebrow">What happens when a deadline passes</span>
        <ul className="small" style={{ margin: '.6rem 0 0', paddingLeft: '1.1rem', color: 'var(--ink-2)' }}>
          {plan.steps
            .filter((s) => s.missed)
            .map((s) => (
              <li key={s.id} style={{ marginBottom: '.45rem' }}>
                <strong>{s.title}:</strong> {s.missed}
              </li>
            ))}
        </ul>
      </div>
    </>
  )
}

function nextCount(plan, progress) {
  const next = plan.steps
    .filter((s) => s.due && !s.done && !progress.steps[s.id])
    .sort((a, b) => a.due - b.due)[0]
  if (!next) return '\u2014'
  const d = diffDays(today(), next.due)
  return d < 0 ? `${Math.abs(d)}d late` : `${d}d left`
}

function nextLabel(plan, progress) {
  const next = plan.steps
    .filter((s) => s.due && !s.done && !progress.steps[s.id])
    .sort((a, b) => a.due - b.due)[0]
  return next ? next.title : 'nothing open'
}

function EvidenceTab({ plan, progress, onProgress }) {
  const items = plan.checklist
  const done = items.filter((i) => progress.checklist[i.id]).length
  const listText = items.map((i) => `- ${progress.checklist[i.id] ? '[x]' : '[ ]'} ${i.label}`).join('\n')
  return (
    <div className="card">
      <div className="card-head">
        <div>
          <span className="eyebrow">Evidence checklist</span>
          <h2 style={{ marginTop: '.2rem' }}>
            {done} of {items.length} ready
          </h2>
        </div>
        <CopyButton text={listText} label="Copy the list" className="btn btn-sm" />
      </div>
      <p className="small muted" style={{ marginBottom: '.8rem' }}>
        This is what this route needs, not a generic list. The bank will ask for the ones with a complaint number and a portal
        acknowledgement, and it can reject a complaint that arrives without them.
      </p>
      <ul className="checklist">
        {items.map((i) => {
          const on = !!progress.checklist[i.id]
          return (
            <li key={i.id} className={on ? 'on' : ''}>
              <input
                type="checkbox"
                id={`chk-${i.id}`}
                checked={on}
                onChange={(e) => onProgress({ checklist: { [i.id]: e.target.checked } })}
              />
              <label htmlFor={`chk-${i.id}`}>
                <span>{i.label}</span>
              </label>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
