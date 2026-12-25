import { useMemo, useState } from 'react'
import { buildPlan } from '../engine/plan.js'
import { nextAction } from '../engine/nextAction.js'
import { diffDays, fmt, inr, toDate, today } from '../engine/dates.js'
import { HELPLINE, HELPLINE_HREF, PORTAL } from '../engine/helplines.js'
import WhatNext from './WhatNext.jsx'
import CopyButton from './CopyButton.jsx'
import BankMail from './BankMail.jsx'
import CalReminder from './CalReminder.jsx'
import { useT } from '../i18n/index.js'

// One next action above the fold. Nothing else.
//
// For a case inside the first hours that action is the 1930 call: the money can
// still be frozen in the other account, and the call is free. For anything
// older the plan's own next action leads, and 1930 is a quiet line under it.
// Everything else - the portal, the letter, the calendar - lives inside the one
// folded "what happens next", one step open at a time.

function Chevron({ open }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" className={`chev${open ? ' open' : ''}`}>
      <path d="M6 9.5 12 15.5 18 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Step({ id, title, open, onToggle, children }) {
  return (
    <div className={`fstep${open ? ' open' : ''}`}>
      <button type="button" className="fstep-head" aria-expanded={open} onClick={onToggle}>
        <span className="fstep-title">{title}</span>
        <Chevron open={open} />
      </button>
      {open && <div className="fstep-body">{children}</div>}
    </div>
  )
}

export default function Result({ item, onProgress, onOpenLetter, onEdit, onDelete }) {
  const { t } = useT()
  const facts = item.facts
  const plan = useMemo(() => buildPlan(facts), [facts])
  const action = useMemo(() => nextAction(plan, facts, item.progress), [plan, facts, item.progress])
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState('portal')

  const marks = (item.progress && item.progress.steps) || {}
  const txn = toDate(facts.txnDate)
  const age = txn ? diffDays(txn, today()) : 99
  const cyberOpen = plan.steps.some((s) => s.id === 'cybercrime' && !s.done && !marks[s.id])
  const fresh = age <= 2 && cyberOpen

  const extraLinks = (action.links || []).filter((l) => !/1930|cybercrime/.test(l.href)).slice(0, 1)

  return (
    <div className="screen">
      <p className="case-line">
        {t(`sit.${facts.situation}.title`, null, plan.meta.title)}
        {facts.amount ? ` · ${inr(facts.amount)}` : ''}
      </p>

      <section className={`next${action.deadline && action.deadline.late ? ' late' : ''}`}>
        <p className="next-kicker">
          {t(fresh ? 'res.fresh.kicker' : action.kickerK, null, fresh ? 'Do this now' : action.kicker)}
        </p>
        <h1 className="next-title">
          {fresh ? t('res.fresh.title') : t(action.titleK, action.p, action.title)}
        </h1>
        <p className="next-detail">
          {fresh ? t('res.fresh.detail') : t(action.detailK, action.p, action.detail)}
        </p>

        {!fresh && action.script && (
          <div className="say">
            <div className="say-head">
              <span>{t('res.sayThis')}</span>
              <CopyButton text={action.script} label={t('res.copy')} className="btn btn-sm btn-quiet" />
            </div>
            <p className="say-text">“{t(action.scriptK, action.p, action.script)}”</p>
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

        {fresh ? (
          <a className="btn btn-primary btn-block next-go" href={HELPLINE_HREF}>
            {t('res.fresh.button', { n: HELPLINE })}
          </a>
        ) : (
          action.stepId && (
            <button
              type="button"
              className="btn btn-primary btn-block next-go"
              onClick={() => onProgress({ steps: { [action.stepId]: true } })}
            >
              {t(action.doneLabelK, null, action.doneLabel)}
            </button>
          )
        )}

        {!fresh && (
          <a className="quiet-link" href={HELPLINE_HREF}>
            {t('res.quiet1930', { n: HELPLINE })}
          </a>
        )}

        {!fresh && extraLinks.length > 0 && (
          <p className="next-link">
            <a href={extraLinks[0].href} target="_blank" rel="noreferrer noopener">
              {extraLinks[0].label}
            </a>
          </p>
        )}
      </section>

      <button type="button" className="disclose" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="disclose-text">
          <span className="disclose-title">{t('res.whatNext')}</span>
          <span className="disclose-sub">{t('res.whatNextSub')}</span>
        </span>
        <Chevron open={open} />
      </button>

      {open && (
        <div className="folded">
          {fresh && action.script && (
            <div className="say">
              <div className="say-head">
                <span>{t('res.sayBank')}</span>
                <CopyButton text={action.script} label={t('res.copy')} className="btn btn-sm btn-quiet" />
              </div>
              <p className="say-text">“{t(action.scriptK, action.p, action.script)}”</p>
            </div>
          )}

          <div className="fsteps">
            <Step
              id="portal"
              title={t('res.steps.portal')}
              open={step === 'portal'}
              onToggle={() => setStep(step === 'portal' ? '' : 'portal')}
            >
              <p className="fstep-text">{t('act.portalSub')}</p>
              <a className="btn btn-block" href={PORTAL} target="_blank" rel="noreferrer noopener">
                {t('act.portal')}
              </a>
            </Step>

            <Step
              id="letter"
              title={t('res.steps.letter')}
              open={step === 'letter'}
              onToggle={() => setStep(step === 'letter' ? '' : 'letter')}
            >
              <BankMail plan={plan} />
              <button type="button" className="quiet-link quiet-left" onClick={onOpenLetter}>
                {t('res.readLetter')}
              </button>
            </Step>

            <Step
              id="cal"
              title={t('res.steps.cal')}
              open={step === 'cal'}
              onToggle={() => setStep(step === 'cal' ? '' : 'cal')}
            >
              <CalReminder plan={plan} progress={item.progress} />
            </Step>
          </div>

          <WhatNext
            plan={plan}
            facts={facts}
            progress={item.progress}
            onProgress={onProgress}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      )}
    </div>
  )
}
