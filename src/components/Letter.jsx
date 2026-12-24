import { useMemo, useState } from 'react'
import { buildPlan } from '../engine/plan.js'
import { useSpeech } from '../lib/useSpeech.js'
import CopyButton from './CopyButton.jsx'
import Mic from './Mic.jsx'

const TABS = [
  { id: 'bank', label: 'Your bank' },
  { id: 'ncrp', label: 'Police portal' },
  { id: 'ombudsman', label: 'Ombudsman' },
]

const FIELDS = [
  { key: 'bankName', label: 'Your bank', placeholder: 'Bank name' },
  { key: 'accountNo', label: 'Account or card number', placeholder: 'XX4471' },
  { key: 'utr', label: 'Transaction reference / UTR', placeholder: '412398771204' },
  { key: 'merchant', label: 'Who received the money', placeholder: 'craftstore@ybl' },
  { key: 'name', label: 'Your name', placeholder: 'As on the bank record' },
  { key: 'mobile', label: 'Mobile number with the bank', placeholder: 'Registered number' },
  { key: 'complaintNo', label: 'Bank complaint number', placeholder: 'NB/2026/884213' },
  { key: 'ncrpAck', label: 'Cybercrime acknowledgement', placeholder: 'From cybercrime.gov.in or 1930' },
]

export default function Letter({ item, onSaveFacts, onBack }) {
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
        <span aria-hidden="true">←</span> Back to your case
      </button>

      <h1 className="q-title">The letter you send</h1>
      <p className="q-help">
        Step 2. Copy it into an email or your bank&apos;s complaint form. Anything in square brackets is still blank: fill it
        before you send.
      </p>

      <div className="tabs" role="tablist" aria-label="Which letter">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={which === t.id}
            className={`tab${which === t.id ? ' on' : ''}`}
            onClick={() => setWhich(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="row letter-tools">
        <CopyButton text={text} label="Copy the letter" className="btn btn-primary" />
        <button type="button" className="btn" onClick={() => window.print()}>
          Print
        </button>
        <span className="fine">{text.split(/\s+/).length} words</span>
      </div>

      <pre className="letter">{text}</pre>

      {gaps.length > 0 && (
        <div className="notice notice-warn">
          <strong>{gaps.length} things are still blank.</strong> The app will not make them up.
          <ul className="gaps">
            {gaps.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      )}

      <button type="button" className="disclose" aria-expanded={openDetails} onClick={() => setOpenDetails((v) => !v)}>
        <span className="disclose-text">
          <span className="disclose-title">Fill the blanks</span>
          <span className="disclose-sub">Add your details so the letter has fewer gaps</span>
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
                <span className="label-text">{f.label}</span>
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
            <span className="label-text">What happened, in your own words</span>
            <textarea
              rows={4}
              value={patch.story}
              placeholder="On Tuesday, 18,500 left my account by UPI. I did not approve it."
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
                {speech.listening ? 'Listening. Tap to stop.' : 'Or say it, and we write it down'}
              </button>
              {speech.listening && speech.text && <p className="voice-heard">{speech.text}</p>}
              {speech.error && <p className="voice-error">{speech.error}</p>}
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
            Save these details
          </button>
        </div>
      )}

    </div>
  )
}
