import { useMemo, useState } from 'react'
import { buildPlan } from '../engine/plan.js'
import { useSpeech } from '../lib/useSpeech.js'
import CopyButton from './CopyButton.jsx'
import Mic from './Mic.jsx'
import { useT } from '../i18n/index.js'

const TABS = [
  { id: 'bank', key: 'letter.tab.bank' },
  { id: 'ncrp', key: 'letter.tab.ncrp' },
  { id: 'ombudsman', key: 'letter.tab.ombudsman' },
]

const FIELDS = [
  { key: 'bankName', k: 'letter.f.bankName', placeholder: 'Bank name' },
  { key: 'accountNo', k: 'letter.f.accountNo', placeholder: 'XX4471' },
  { key: 'utr', k: 'letter.f.utr', placeholder: '412398771204' },
  { key: 'merchant', k: 'letter.f.merchant', placeholder: 'craftstore@ybl' },
  { key: 'name', k: 'letter.f.name', placeholder: 'As on the bank record' },
  { key: 'mobile', k: 'letter.f.mobile', placeholder: 'Registered number' },
  { key: 'complaintNo', k: 'letter.f.complaintNo', placeholder: 'NB/2026/884213' },
  { key: 'ncrpAck', k: 'letter.f.ncrpAck', placeholder: 'From cybercrime.gov.in or 1930' },
]

export default function Letter({ item, onSaveFacts, onBack }) {
  const { t } = useT()
  const facts = item.facts
  const plan = useMemo(() => buildPlan(facts), [facts])
  const [which, setWhich] = useState('bank')
  const [openDetails, setOpenDetails] = useState(false)
  const [patch, setPatch] = useState(() => {
    const p = {}
    FIELDS.forEach((f) => {
      p[f.key] = facts[f.key] || ''
    })
    p.story = facts.story || ''
    return p
  })

  const speech = useSpeech((text) => {
    const story = [facts.story, text].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
    setPatch((p) => ({ ...p, story }))
    onSaveFacts({ ...facts, story })
  })

  const text = plan.letters[which] || ''
  const gaps = Array.from(new Set(text.match(/\[[^\]]{2,80}\]/g) || []))

  return (
    <div className="screen">
      <button type="button" className="back" onClick={onBack}>
        <span aria-hidden="true">←</span> {t('letter.back')}
      </button>

      <h1 className="q-title">{t('letter.title')}</h1>
      <p className="q-help">{t('letter.help')}</p>

      <div className="tabs" role="tablist" aria-label={t('letter.title')}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={which === tab.id}
            className={`tab${which === tab.id ? ' on' : ''}`}
            onClick={() => setWhich(tab.id)}
          >
            {t(tab.key)}
          </button>
        ))}
      </div>

      <div className="row letter-tools">
        <CopyButton text={text} label={t('letter.copy')} className="btn btn-primary" />
        <button type="button" className="btn" onClick={() => window.print()}>
          {t('letter.print')}
        </button>
        <span className="fine">{t('letter.words', { n: text.split(/\s+/).length })}</span>
      </div>

      {which === 'bank' && (
        <div className="explain">
          <p className="explain-title">{t('letter.explain')}</p>
          <p className="explain-text">{t(`letter.x.${plan.code}`)}</p>
        </div>
      )}

      <pre className="letter">{text}</pre>

      {gaps.length > 0 && (
        <div className="notice notice-warn">
          <strong>{t('letter.gaps', { n: gaps.length })}</strong> {t('letter.gapsBody')}
          <ul className="gaps">
            {gaps.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      )}

      <button type="button" className="disclose" aria-expanded={openDetails} onClick={() => setOpenDetails((v) => !v)}>
        <span className="disclose-text">
          <span className="disclose-title">{t('letter.fill')}</span>
          <span className="disclose-sub">{t('letter.fillSub')}</span>
        </span>
        <span className="arrow" aria-hidden="true">
          {openDetails ? '−' : '+'}
        </span>
      </button>

      {openDetails && (
        <div className="details">
          <div className="grid-2">
            {FIELDS.map((f) => (
              <label className="field" key={f.key}>
                <span className="label-text">{t(f.k)}</span>
                <input
                  type="text"
                  value={patch[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => setPatch((p) => ({ ...p, [f.key]: e.target.value }))}
                />
              </label>
            ))}
          </div>

          <label className="field">
            <span className="label-text">{t('letter.storyLabel')}</span>
            <textarea
              rows={4}
              value={patch.story}
              placeholder={t('letter.storyPlaceholder')}
              onChange={(e) => setPatch((p) => ({ ...p, story: e.target.value }))}
            />
          </label>

          {speech.supported && (
            <div className="voice">
              <button
                type="button"
                className={`mic${speech.listening ? ' on' : ''}`}
                onClick={() => (speech.listening ? speech.stop() : speech.start())}
              >
                <Mic listening={speech.listening} />
                {speech.listening ? t('intake.voice.stop') : t('intake.voice.write')}
              </button>
              {speech.listening && speech.text && <p className="voice-heard">{speech.text}</p>}
              {speech.error && <p className="voice-error">{t(speech.error)}</p>}
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => {
              onSaveFacts({ ...facts, ...patch })
              setOpenDetails(false)
            }}
          >
            {t('letter.save')}
          </button>
        </div>
      )}

    </div>
  )
}
