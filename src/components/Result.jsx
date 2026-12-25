import { useMemo, useState } from 'react'
import { buildPlan } from '../engine/plan.js'
import { nextAction } from '../engine/nextAction.js'
import { fmt, inr } from '../engine/dates.js'
import WhatNext from './WhatNext.jsx'
import CopyButton from './CopyButton.jsx'
import ActNow from './ActNow.jsx'
import BankMail from './BankMail.jsx'
import CalReminder from './CalReminder.jsx'
import { useT } from '../i18n/index.js'

function Chevron({ open }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" className={`chev${open ? ' open' : ''}`}>
      <path d="M6 9.5 12 15.5 18 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Result({ item, onProgress, onOpenLetter, onEdit, onDelete }) {
  const { t } = useT()
  const facts = item.facts
  const plan = useMemo(() => buildPlan(facts), [facts])
  const action = useMemo(() => nextAction(plan, facts, item.progress), [plan, facts, item.progress])
  const [open, setOpen] = useState(false)

  return (
    <div className="screen">
      <p className="case-line">
        {t(`sit.${facts.situation}.title`, null, plan.meta.title)}
        {facts.amount ? ` · ${inr(facts.amount)}` : ''}
      </p>

      <section className={`next${action.deadline && action.deadline.late ? ' late' : ''}`}>
        <p className="next-kicker">{t(action.kickerK, null, action.kicker)}</p>
        <h1 className="next-title">{t(action.titleK, action.p, action.title)}</h1>
        <p className="next-detail">{t(action.detailK, action.p, action.detail)}</p>

        {action.script && (
          <div className="say">
            <div className="say-head">
              <span>{t('res.sayThis')}</span>
              <CopyButton text={action.script} label={t('res.copy')} className="btn btn-sm btn-quiet" />
            </div>
            <p className="say-text">“{t(action.scriptK, action.p, action.script)}”</p>
          </div>
        )}

        {action.links && (
          <div className="row links">
            {action.links.filter((l) => !/1930|cybercrime/.test(l.href)).map((l) => (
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
            <span className="d-label">{t(action.deadline.labelK, null, action.deadline.label)}</span>
            <span className="d-main">
              <span className="d-date">{fmt(action.deadline.date)}</span>
              <span className={`d-days${action.deadline.late ? ' late' : ''}`}>
                {t(action.deadline.textK, action.deadline.textP, action.deadline.text)}
              </span>
            </span>
            {action.deadline.note && (
              <span className="d-note">{t(action.deadline.noteK, null, action.deadline.note)}</span>
            )}
          </div>
        )}

        {action.stepId && (
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => onProgress({ steps: { [action.stepId]: true } })}
          >
            {t(action.doneLabelK, null, action.doneLabel)}
          </button>
        )}
      </section>

      <ActNow>
        <BankMail plan={plan} />
        <CalReminder plan={plan} progress={item.progress} />
      </ActNow>

      <button type="button" className="disclose" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="disclose-text">
          <span className="disclose-title">{t('res.whatNext')}</span>
          <span className="disclose-sub">{t('res.whatNextSub')}</span>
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
          <span className="disclose-title">{t('res.letterRow')}</span>
          <span className="disclose-sub">{t('res.letterRowSub')}</span>
        </span>
        <span className="arrow" aria-hidden="true">
          →
        </span>
      </button>
    </div>
  )
}
