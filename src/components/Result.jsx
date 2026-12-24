import { useMemo, useState } from 'react'
import { buildPlan } from '../engine/plan.js'
import { nextAction } from '../engine/nextAction.js'
import { fmt } from '../engine/dates.js'
import WhatNext from './WhatNext.jsx'
import CopyButton from './CopyButton.jsx'

function Chevron({ open }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" className={`chev${open ? ' open' : ''}`}>
      <path d="M6 9.5 12 15.5 18 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Result({ item, onProgress, onOpenLetter, onEdit, onDelete }) {
  const facts = item.facts
  const plan = useMemo(() => buildPlan(facts), [facts])
  const action = useMemo(() => nextAction(plan, facts, item.progress), [plan, facts, item.progress])
  const [open, setOpen] = useState(false)

  return (
    <div className="screen">
      <p className="case-line">{facts.label || plan.meta.title}</p>

      <section className={`next${action.deadline && action.deadline.late ? ' late' : ''}`}>
        <p className="next-kicker">{action.kicker}</p>
        <h1 className="next-title">{action.title}</h1>
        <p className="next-detail">{action.detail}</p>

        {action.script && (
          <div className="say">
            <div className="say-head">
              <span>Say this</span>
              <CopyButton text={action.script} label="Copy" className="btn btn-sm btn-quiet" />
            </div>
            <p className="say-text">“{action.script}”</p>
          </div>
        )}

        {action.links && (
          <div className="row links">
            {action.links.map((l) => (
              <a
                key={l.href}
                className="btn"
                href={l.href}
                target={l.href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer noopener"
              >
                {l.label}
              </a>
            ))}
          </div>
        )}

        {action.deadline && (
          <div className="deadline">
            <span className="d-label">{action.deadline.label}</span>
            <span className="d-main">
              <span className="d-date">{fmt(action.deadline.date)}</span>
              <span className={`d-days${action.deadline.late ? ' late' : ''}`}>{action.deadline.text}</span>
            </span>
            {action.deadline.note && <span className="d-note">{action.deadline.note}</span>}
          </div>
        )}

        {action.stepId && (
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => onProgress({ steps: { [action.stepId]: true } })}
          >
            {action.doneLabel}
          </button>
        )}
      </section>

      <button type="button" className="disclose" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="disclose-text">
          <span className="disclose-title">What happens next</span>
          <span className="disclose-sub">
            The full route, the dates, and the rules behind them
          </span>
        </span>
        <Chevron open={open} />
      </button>

      {open && (
        <WhatNext
          plan={plan}
          facts={facts}
          progress={item.progress}
          onProgress={onProgress}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}

      <button type="button" className="disclose letter-row" onClick={onOpenLetter}>
        <span className="disclose-text">
          <span className="disclose-title">The letter you send</span>
          <span className="disclose-sub">Step 2 · written for your bank, ready to copy</span>
        </span>
        <span className="arrow" aria-hidden="true">
          →
        </span>
      </button>
    </div>
  )
}
