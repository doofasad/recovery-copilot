import { RULES, DISCLAIMER } from '../engine/rules.js'
import { INSTRUMENTS, SITUATIONS } from '../engine/classify.js'
import { dueLabel, fmt, inr, toDate, urgency } from '../engine/dates.js'
import { useT } from '../i18n/index.js'
import { daysKey } from '../engine/nextAction.js'

// Everything the product knows, one tap down. The result screen shows one
// action; this is the reasoning behind it, in the order a person would need it.

function answers(facts, t) {
  const s = SITUATIONS.find((x) => x.id === facts.situation)
  const i = INSTRUMENTS.find((x) => x.id === facts.instrument)
  const notSet = t('wn.notSet')
  const rows = [
    ['wn.what', s ? t(`sit.${s.id}.title`, null, s.label) : notSet],
    ['wn.how', i ? t(`ins.${i.id}.title`, null, i.label) : notSet],
    ['wn.amount', facts.amount ? inr(facts.amount) : notSet],
    ['wn.date', facts.txnDate ? fmt(toDate(facts.txnDate)) : notSet],
    [
      'wn.alert',
      facts.alertDate ? t('wn.alertYes', { date: fmt(toDate(facts.alertDate)) }) : t('wn.alertNo'),
    ],
    [
      'wn.told',
      facts.reportedToBank === 'yes'
        ? facts.reportDate
          ? t('wn.toldYesOn', { date: fmt(toDate(facts.reportDate)) })
          : t('wn.toldYes')
        : t('wn.notYet'),
    ],
  ]
  return rows
}

export default function WhatNext({ plan, facts, progress, onProgress, onEdit, onDelete }) {
  const { t } = useT()
  const marks = (progress && progress.steps) || {}
  const checks = (progress && progress.checklist) || {}
  const isDone = (s) => s.done || !!marks[s.id]
  const readyCount = plan.checklist.filter((c) => checks[c.id]).length

  return (
    <div className="whatnext">
      <section className="block">
        <h2 className="block-title">{t('wn.answers')}</h2>
        <dl className="kv">
          {answers(facts, t).map(([k, v]) => (
            <div key={k} className="kv-row">
              <dt>{t(k)}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {plan.meta && plan.meta.conflict && (
          <p className="notice notice-warn" style={{ marginTop: '.8rem' }}>
            {t('wn.conflict', {
              title: t(`ct.${plan.meta.conflict.code}.title`, null, plan.meta.conflict.title),
            })}
          </p>
        )}
        <button type="button" className="btn btn-block btn-quiet" onClick={onEdit}>
          {t('wn.change')}
        </button>
      </section>

      <section className="block">
        <h2 className="block-title">{t('wn.steps')}</h2>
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
                  <span className="route-title">{t(`${s.k}.title`, s.p, s.title)}</span>
                </div>
                <p className="route-who">
                  {s.actor === 'You' ? t('wn.youDo') : t(`who.${s.actor}`, null, s.actor)}
                </p>
                <p className="route-text">{t(`${s.k}.detail`, s.p, s.detail)}</p>
                <div className="route-meta">
                  {s.due ? (
                    <span className={`pill ${u === 'overdue' ? 'pill-danger' : u === 'urgent' ? 'pill-warn' : 'pill-line'}`}>
                      {fmt(s.due)} · {t(daysKey(s.due).k, daysKey(s.due).p, daysKey(s.due).en)}
                    </span>
                  ) : (
                    <span className="pill pill-line">{t('wn.noDeadline')}</span>
                  )}
                  {s.optional && <span className="pill pill-line">{t('wn.onlyIf')}</span>}
                </div>
                {s.note && <p className="route-note">{t(s.noteK, s.p, s.note)}</p>}
                {s.missed && (
                  <p className="route-note">
                    <strong>{t('wn.ifPasses')}</strong> {t(`${s.k}.missed`, s.p, s.missed)}
                  </p>
                )}
                <label className="route-check">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={(e) => onProgress({ steps: { [s.id]: e.target.checked } })}
                  />
                  {t('wn.done')}
                </label>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="block">
        <h2 className="block-title">
          {t('wn.ready')} <span className="block-count">{readyCount} / {plan.checklist.length}</span>
        </h2>
        <p className="block-help">{t('wn.readyHelp')}</p>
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
                <label htmlFor={`chk-${c.id}`}>{t(`ck.${c.id}`, null, c.label)}</label>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="block">
        <h2 className="block-title">{t('wn.rules')}</h2>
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
                {r.confidence === 'uncertain' && <span className="pill pill-warn">{t('wn.uncertain')}</span>}
                {r.uncertainty && <p className="rule-note">{r.uncertainty}</p>}
              </li>
            )
          })}
        </ul>
        <p className="fine">{t('app.disclaimer', null, DISCLAIMER)}</p>
        <button type="button" className="btn btn-block btn-quiet btn-danger" onClick={onDelete}>
          {t('wn.delete')}
        </button>
      </section>
    </div>
  )
}
