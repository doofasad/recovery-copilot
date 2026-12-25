import { useState } from 'react'
import { BANKS } from '../engine/banks.js'
import { mailtoHref, subjectOf } from '../lib/files.js'
import { useT } from '../i18n/index.js'

// The letter, straight into the person's own mail app, addressed to the
// address their bank publishes for complaints. The address is never guessed:
// it comes from the list read off each bank's own site, and the person sees
// which address is being used before they send.

export default function BankMail({ plan }) {
  const { t } = useT()
  const [id, setId] = useState('')
  const bank = BANKS.find((b) => b.id === id)
  const other = id === 'other'
  const letter = bank ? plan.letters.bank.replace(/\[bank name\]/g, bank.name) : plan.letters.bank
  const subject = subjectOf(letter)
  const href = mailtoHref(bank ? bank.email : '', subject, letter)
  const ready = !!bank || other

  return (
    <div className="send">
      <label className="field send-pick">
        <span className="label-text">{t('act.bankPick')}</span>
        <select value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">—</option>
          {BANKS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
          <option value="other">{t('act.bankOther')}</option>
        </select>
      </label>

      {ready ? (
        <a className="btn btn-primary btn-block send-btn" href={href}>
          {t('act.mail')}
        </a>
      ) : (
        <button type="button" className="btn btn-block send-btn" disabled>
          {t('act.mail')}
        </button>
      )}

      <p className="send-sub">
        {bank ? `${bank.name} · ${bank.email}` : t('act.mailSub')}
      </p>
      {ready && <p className="send-note">{t('act.mailNote')}</p>}
      {ready && <p className="send-note">{t('act.mailCut')}</p>}
    </div>
  )
}
