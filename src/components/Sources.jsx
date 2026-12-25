import { RULES, CHECKED_ON } from '../engine/rules.js'
import { fmt, toDate } from '../engine/dates.js'
import { BANKS, BANKS_CHECKED_ON } from '../engine/banks.js'
import { useT } from '../i18n/index.js'

const ORDER = [
  'rbi-rbcd-2025',
  'rbi-2026-amendment',
  'rbi-2017',
  'rbi-2019-tat',
  'npci-chargeback-window',
  'npci-184a',
  'npci-184b',
  'ncrp',
  'rbios-2026',
  'nch',
]

export default function Sources({ onBack }) {
  const { t } = useT()
  return (
    <>
      <button type="button" className="back" onClick={onBack}>
        <span aria-hidden="true">&larr;</span> {t('app.home')}
      </button>
      <div className="hero">
        <h1>{t('sources.title')}</h1>
        <p>{t('sources.intro')}</p>
        <p className="small muted">{t('sources.readOn', { date: fmt(toDate(CHECKED_ON)) })}</p>
      </div>

      <div className="card">
        {ORDER.map((id) => {
          const r = RULES[id]
          return (
            <div className="source" key={id}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h3>{r.title}</h3>
                <span className={`pill ${r.confidence === 'uncertain' ? 'pill-warn' : 'pill-ok'}`}>
                  {r.confidence === 'uncertain' ? t('sources.uncertain') : t('sources.confirmed')}
                </span>
              </div>
              <div className="source-id" style={{ marginTop: '.3rem' }}>
                {r.issuer} &middot; {r.ref} &middot; {fmt(toDate(r.date))}
              </div>
              <p className="small" style={{ marginTop: '.5rem', color: 'var(--ink-2)' }}>
                {r.summary}
              </p>
              <p className="tiny muted">
                <strong>{t('sources.applies')}</strong> {r.appliesTo}
              </p>
              {r.uncertainty && (
                <div className="notice notice-warn" style={{ marginTop: '.5rem' }}>
                  {r.uncertainty}
                </div>
              )}
              {r.quotes.map((q, i) => (
                <blockquote key={i}>
                  &ldquo;{q.text}&rdquo;
                  <cite>{q.cite}</cite>
                </blockquote>
              ))}
              <p className="small" style={{ marginTop: '.5rem' }}>
                <a href={r.url} target="_blank" rel="noreferrer noopener">
                  {t('sources.open')}
                </a>
              </p>
            </div>
          )
        })}
      </div>

      <div className="card">
        <h2 className="block-title">{t('sources.banks')}</h2>
        <p className="small muted">{t('sources.banksIntro')}</p>
        <ul className="banklist">
          {BANKS.map((b) => (
            <li key={b.id}>
              <span className="bank-name">{b.name}</span>
              <span className="mono">{b.email}</span>
              <span className="tiny muted">{b.src}</span>
            </li>
          ))}
        </ul>
        <p className="tiny muted">{t('act.checked', { date: fmt(toDate(BANKS_CHECKED_ON)) })}</p>
      </div>
    </>
  )
}
