import { RULES, DISCLAIMER } from '../engine/rules.js'
import { INSTRUMENTS, SITUATIONS } from '../engine/classify.js'
import { dueLabel, fmt, inr, toDate, urgency } from '../engine/dates.js'

// Everything the product knows, one tap down. The result screen shows one
// action; this is the reasoning behind it, in the order a person would need it.

function answers(facts) {
  const s = SITUATIONS.find((x) => x.id === facts.situation)
  const i = INSTRUMENTS.find((x) => x.id === facts.instrument)
  const rows = [
    ['What happened', s ? s.label : 'Not set'],
    ['How it left', i ? i.label : 'Not set'],
    ['Amount', facts.amount ? inr(facts.amount) : 'Not set'],
    ['Date', facts.txnDate ? fmt(toDate(facts.txnDate)) : 'Not set'],
    ['Bank message', facts.alertDate ? `Yes, on ${fmt(toDate(facts.alertDate))}` : 'No, or not remembered'],
    ['Told the bank', facts.reportedToBank === 'yes' ? (facts.reportDate ? `Yes, on ${fmt(toDate(facts.reportDate))}` : 'Yes') : 'Not yet'],
  ]
  return rows
}

export default function WhatNext({ plan, facts, progress, onProgress, onEdit, onDelete }) {
  const marks = (progress && progress.steps) || {}
  const checks = (progress && progress.checklist) || {}
  const isDone = (s) => s.done || !!marks[s.id]
  const readyCount = plan.checklist.filter((c) => checks[c.id]).length

  return (
    <div className="whatnext">
      <section className="block">
        <h2 className="block-title">Your answers</h2>
        <dl className="kv">
          {answers(facts).map(([k, v]) => (
            <div key={k} className="kv-row">
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {plan.meta && plan.meta.conflict && (
          <p className="notice notice-warn" style={{ marginTop: '.8rem' }}>
            This also looks like “{plan.meta.conflict.title}”. Your answer was used. Change it if it is wrong.
          </p>
        )}
        <button type="button" className="btn btn-block btn-quiet" onClick={onEdit}>
          Change my answers
        </button>
      </section>

      <section className="block">
        <h2 className="block-title">The steps, in order</h2>
        <ol className="route">
          {plan.steps.map((s, i) => {
            const done = isDone(s)
            const u = urgency(s.due, done)
            return (
              <li key={s.id} className={done ? 'done' : ''}>
                <div className="route-head">
                  <span className="route-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="route-title">{s.title}</span>
                </div>
                <p className="route-who">{s.actor === 'You' ? 'You do this' : s.actor}</p>
                <p className="route-text">{s.detail}</p>
                <div className="route-meta">
                  {s.due ? (
                    <span className={`pill ${u === 'overdue' ? 'pill-danger' : u === 'urgent' ? 'pill-warn' : 'pill-line'}`}>
                      {dueLabel(s.due)}
                    </span>
                  ) : (
                    <span className="pill pill-line">No fixed deadline</span>
                  )}
                  {s.optional && <span className="pill pill-line">Only if needed</span>}
                </div>
                {s.note && <p className="route-note">{s.note}</p>}
                {s.missed && (
                  <p className="route-note">
                    <strong>If it passes:</strong> {s.missed}
                  </p>
                )}
                <label className="route-check">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={(e) => onProgress({ steps: { [s.id]: e.target.checked } })}
                  />
                  Done
                </label>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="block">
        <h2 className="block-title">
          What to have ready <span className="block-count">{readyCount} of {plan.checklist.length}</span>
        </h2>
        <p className="block-help">This is what your bank will ask for on this route. Nothing is sent from here.</p>
        <ul className="checklist">
          {plan.checklist.map((c) => {
            const on = !!checks[c.id]
            return (
              <li key={c.id} className={on ? 'on' : ''}>
                <input
                  type="checkbox"
                  id={`chk-${c.id}`}
                  checked={on}
                  onChange={(e) => onProgress({ checklist: { [c.id]: e.target.checked } })}
                />
                <label htmlFor={`chk-${c.id}`}>{c.label}</label>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="block">
        <h2 className="block-title">The rules behind this</h2>
        <ul className="rules">
          {plan.sources.map((id) => {
            const r = RULES[id]
            return (
              <li key={id}>
                <a href={r.url} target="_blank" rel="noreferrer noopener">
                  {r.title}
                </a>
                <span className="rule-meta">
                  {r.issuer} · {r.ref}
                </span>
                {r.confidence === 'uncertain' && <span className="pill pill-warn">uncertain</span>}
                {r.uncertainty && <p className="rule-note">{r.uncertainty}</p>}
              </li>
            )
          })}
        </ul>
        <p className="fine">{DISCLAIMER}</p>
        <button type="button" className="btn btn-block btn-quiet btn-danger" onClick={onDelete}>
          Delete this case
        </button>
      </section>
    </div>
  )
}
