import { buildPlan } from '../engine/plan.js'
import { diffDays, fmt, inr, toDate, today } from '../engine/dates.js'
import { useT } from '../i18n/index.js'

function nextDeadline(plan, progress) {
  const open = plan.steps
    .filter((s) => !s.done && !(progress && progress.steps && progress.steps[s.id]) && s.due)
    .map((s) => ({ ...s, d: diffDays(today(), s.due) }))
    .sort((a, b) => a.d - b.d)
  return open[0] || null
}

export default function Saved({ cases, onOpen, onNew, onSeed }) {
  const { t } = useT()
  return (
    <div className="screen">
      <h1 className="q-title">{t('saved.title')}</h1>
      <p className="q-help">{t('saved.help')}</p>

      {cases.length === 0 ? (
        <div className="empty">
          <p>{t('saved.empty')}</p>
          <button type="button" className="btn btn-primary btn-block" onClick={onNew}>
            {t('saved.new')}
          </button>
        </div>
      ) : (
        <div className="caselist">
          {cases.map((c) => {
            const plan = buildPlan(c.facts)
            const next = nextDeadline(plan, c.progress)
            return (
              <button key={c.id} type="button" className="casecard" onClick={() => onOpen(c.id)}>
                <span className="case-title">
                  {t(`sit.${c.facts.situation}.title`, null, plan.meta.title)}
                </span>
                <span className="case-meta">
                  {inr(c.facts.amount)} ·{' '}
                  {c.facts.txnDate ? fmt(toDate(c.facts.txnDate)) : t('saved.dateNotSet')}
                  {c.sample ? ` · ${t('saved.example')}` : ''}
                </span>
                <span className="case-next">
                  {next
                    ? next.d < 0
                      ? t('saved.daysLate', { n: Math.abs(next.d), title: t(next.k, next.p, next.title) })
                      : next.d === 0
                      ? t('saved.dueToday', { title: t(next.k, next.p, next.title) })
                      : t('saved.daysLeft', { n: next.d, title: t(next.k, next.p, next.title) })
                    : t('saved.nothingOpen')}
                </span>
              </button>
            )
          })}
          <button type="button" className="btn btn-primary btn-block" onClick={onNew}>
            {t('saved.new')}
          </button>
        </div>
      )}

      {cases.length === 0 && (
        <button type="button" className="btn btn-block btn-quiet" onClick={onSeed}>
          {t('saved.examples')}
        </button>
      )}
    </div>
  )
}
