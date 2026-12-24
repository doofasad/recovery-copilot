import { RULES, CHECKED_ON } from '../engine/rules.js'
import { fmt, toDate } from '../engine/dates.js'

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
  return (
    <>
      <div className="row" style={{ marginBottom: '.9rem' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
          &larr; All cases
        </button>
      </div>
      <div className="hero">
        <h1>The rules, and where each one was read</h1>
        <p>
          Every deadline in this app traces to one of the documents below. Each entry gives the circular number, the date, a
          quotation from the text, and a link. Where a number could not be confirmed against the primary document, the entry
          says so instead of presenting it as settled.
        </p>
        <p className="small muted">Read on {fmt(toDate(CHECKED_ON))}. Rules change; check the link before you rely on a number.</p>
      </div>

      <div className="card">
        {ORDER.map((id) => {
          const r = RULES[id]
          return (
            <div className="source" key={id}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h3>{r.title}</h3>
                <span className={`pill ${r.confidence === 'uncertain' ? 'pill-warn' : 'pill-ok'}`}>
                  {r.confidence === 'uncertain' ? 'Uncertain' : 'Confirmed'}
                </span>
              </div>
              <div className="source-id" style={{ marginTop: '.3rem' }}>
                {r.issuer} &middot; {r.ref} &middot; {fmt(toDate(r.date))}
              </div>
              <p className="small" style={{ marginTop: '.5rem', color: 'var(--ink-2)' }}>
                {r.summary}
              </p>
              <p className="tiny muted">
                <strong>Applies to:</strong> {r.appliesTo}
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
                  Open the source
                </a>
              </p>
            </div>
          )
        })}
      </div>
    </>
  )
}
