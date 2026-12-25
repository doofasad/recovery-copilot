import { HELPLINE, HELPLINE_HREF, PORTAL } from '../engine/helplines.js'
import { useT } from '../i18n/index.js'

// The block that sits under the one next action on the result screen. In a
// fraudulent debit the money is still in the chain of accounts for a short
// while, and 1930 is what freezes it. It is free, it is one tap, and it is on
// the screen whether or not the plan's own next step is the portal report.

export default function ActNow({ children }) {
  const { t } = useT()
  return (
    <section className="act">
      <h2 className="act-title">{t('act.title')}</h2>
      <p className="act-line">{t('act.line')}</p>

      <div className="act-grid">
        <a className="act-btn act-call" href={HELPLINE_HREF}>
          <span className="act-btn-label">{t('act.call')}</span>
          <span className="act-btn-sub">{t('act.callSub')}</span>
          <span className="act-num" aria-hidden="true">{HELPLINE}</span>
        </a>
        <a className="act-btn" href={PORTAL} target="_blank" rel="noreferrer noopener">
          <span className="act-btn-label">{t('act.portal')}</span>
          <span className="act-btn-sub">{t('act.portalSub')}</span>
        </a>
      </div>

      {children}
    </section>
  )
}
