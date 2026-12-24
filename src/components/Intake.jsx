import { useMemo, useState } from 'react'
import { ACCOUNT_TYPES, CASE_TYPES, INSTRUMENTS, SITUATIONS, classify } from '../engine/classify.js'
import { addDays, addWorkingDays, fmt, iso, toDate, today } from '../engine/dates.js'
import { regimeFor } from '../engine/plan.js'

const EMPTY = {
  name: '',
  story: '',
  sms: '',
  situation: '',
  instrument: '',
  txnDate: iso(today()),
  alertDate: '',
  amount: '',
  reportedToBank: 'not-yet',
  reportDate: '',
  complaintNo: '',
  ncrpAck: '',
  bankName: '',
  merchant: '',
  utr: '',
  accountNo: '',
  mobile: '',
  accountType: 'sb',
}

export default function Intake({ onSave, onCancel, initial }) {
  const [f, setF] = useState(() => ({ ...EMPTY, ...(initial || {}) }))
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState(false)

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  const preview = useMemo(() => {
    if (!f.situation || !f.txnDate) return null
    const facts = { ...f, amount: Number(f.amount) || 0 }
    const c = classify(facts)
    const regime = regimeFor(f.txnDate)
    const txn = toDate(f.txnDate)
    const basis = f.alertDate ? toDate(f.alertDate) : txn
    const window = regime === '2026' ? addDays(txn, 5) : addWorkingDays(basis, 3)
    return { c, regime, window, assumed: !f.alertDate }
  }, [f])

  function submit(e) {
    e.preventDefault()
    const next = {}
    if (!f.situation) next.situation = 'Choose what happened. This is what picks the route.'
    if (!f.txnDate) next.txnDate = 'The transaction date starts most of the clocks.'
    if (!f.amount || Number(f.amount) <= 0) next.amount = 'Enter the amount that was taken.'
    if (f.reportedToBank === 'yes' && !f.reportDate) next.reportDate = 'When did the bank register the complaint?'
    setErrors(next)
    setTouched(true)
    if (Object.keys(next).length) {
      const first = document.querySelector('[aria-invalid="true"]')
      if (first) first.focus()
      return
    }
    const facts = {
      ...f,
      amount: Number(f.amount),
      classification: classify({ ...f, amount: Number(f.amount) }).code,
      label: f.label || labelFor(f),
    }
    onSave(facts)
  }

  return (
    <div className="split">
      <div>
        <div className="hero" style={{ marginBottom: '1rem' }}>
          <span className="eyebrow">{initial ? 'Edit case' : 'New case'}</span>
          <h1 style={{ marginTop: '.3rem' }}>{initial ? 'Correct the facts' : 'What happened?'}</h1>
          <p>
            Plain words are enough. The more precise you are about dates, the more precise the deadlines. Anything you leave
            blank stays blank and is shown as a gap rather than guessed.
          </p>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="card">
            <label className="field">
              <span className="label-text">Tell it in your own words</span>
              <textarea
                value={f.story}
                onChange={set('story')}
                placeholder="On Tuesday 18,500 left my account by UPI. I did not approve it and I got the SMS at 9:14."
                rows={4}
              />
              <span className="hint">What happened, when you found out, and what you have done so far.</span>
            </label>

            <label className="field">
              <span className="label-text">Bank SMS or statement line (optional)</span>
              <textarea
                value={f.sms}
                onChange={set('sms')}
                placeholder="Rs.18,500.00 debited from A/c XX4471 on 15-12-26 to VPA ... (UPI Ref ...)"
                rows={2}
              />
              <span className="hint">Paste it as it is. The app reads the reference number from it when you fill the letter.</span>
            </label>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <span className="eyebrow">Step 1</span>
                <h2 style={{ marginTop: '.15rem' }}>Which one is closest?</h2>
              </div>
            </div>
            <div className="choice-set" role="radiogroup" aria-label="What happened">
              {SITUATIONS.map((s) => (
                <label key={s.id} className={`choice ${f.situation === s.id ? 'sel' : ''}`}>
                  <input
                    type="radio"
                    name="situation"
                    value={s.id}
                    checked={f.situation === s.id}
                    onChange={set('situation')}
                    aria-invalid={touched && !!errors.situation}
                  />
                  <span>
                    {s.label}
                    <span className="choice-sub">{s.sub}</span>
                  </span>
                </label>
              ))}
            </div>
            {errors.situation && <p className="small" style={{ color: 'var(--danger)' }}>{errors.situation}</p>}

            <label className="field">
              <span className="label-text">How did the money leave?</span>
              <select value={f.instrument} onChange={set('instrument')}>
                <option value="">Choose the channel</option>
                {INSTRUMENTS.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.label}
                  </option>
                ))}
              </select>
              <span className="hint">UPI and cards have chargeback rights. Other channels usually only have the bank complaint.</span>
            </label>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <span className="eyebrow">Step 2</span>
                <h2 style={{ marginTop: '.15rem' }}>The facts the rules turn on</h2>
              </div>
            </div>
            <div className="grid-2">
              <label className="field">
                <span className="label-text">Amount debited</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="1"
                  value={f.amount}
                  onChange={set('amount')}
                  placeholder="18500"
                  aria-invalid={touched && !!errors.amount}
                />
                {errors.amount && <span className="hint" style={{ color: 'var(--danger)' }}>{errors.amount}</span>}
              </label>
              <label className="field">
                <span className="label-text">Date of the transaction</span>
                <input type="date" value={f.txnDate} onChange={set('txnDate')} max={iso(today())} aria-invalid={touched && !!errors.txnDate} />
                {errors.txnDate && <span className="hint" style={{ color: 'var(--danger)' }}>{errors.txnDate}</span>}
              </label>
            </div>
            <label className="field">
              <span className="label-text">When did the bank&apos;s alert for it arrive? (optional)</span>
              <input type="date" value={f.alertDate} onChange={set('alertDate')} max={iso(today())} />
              <span className="hint">
                This matters: until 31 December 2026 the three-working-day clock runs from the bank&apos;s alert, not from the
                transaction. Leave it blank and the app counts from the transaction and says so.
              </span>
            </label>

            <label className="field">
              <span className="label-text">Account type</span>
              <select value={f.accountType} onChange={set('accountType')}>
                {ACCOUNT_TYPES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
              <span className="hint">Used only for the liability cap that applies to a late report.</span>
            </label>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <span className="eyebrow">Step 3</span>
                <h2 style={{ marginTop: '.15rem' }}>Have you told the bank yet?</h2>
              </div>
            </div>
            <div className="choice-set" role="radiogroup" aria-label="Reported to the bank">
              <label className={`choice ${f.reportedToBank === 'yes' ? 'sel' : ''}`}>
                <input type="radio" name="reported" checked={f.reportedToBank === 'yes'} onChange={() => setF((s) => ({ ...s, reportedToBank: 'yes' }))} />
                <span>Yes, I have a complaint number</span>
              </label>
              <label className={`choice ${f.reportedToBank === 'not-yet' ? 'sel' : ''}`}>
                <input type="radio" name="reported" checked={f.reportedToBank === 'not-yet'} onChange={() => setF((s) => ({ ...s, reportedToBank: 'not-yet' }))} />
                <span>
                  Not yet
                  <span className="choice-sub">The app will put the complaint first on the list.</span>
                </span>
              </label>
            </div>
            {f.reportedToBank === 'yes' && (
              <div className="grid-2">
                <label className="field">
                  <span className="label-text">Date the complaint was registered</span>
                  <input type="date" value={f.reportDate} onChange={set('reportDate')} max={iso(today())} aria-invalid={touched && !!errors.reportDate} />
                  {errors.reportDate && <span className="hint" style={{ color: 'var(--danger)' }}>{errors.reportDate}</span>}
                </label>
                <label className="field">
                  <span className="label-text">Complaint number</span>
                  <input type="text" value={f.complaintNo} onChange={set('complaintNo')} placeholder="NB/2026/884213" />
                </label>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <span className="eyebrow">Step 4</span>
                <h2 style={{ marginTop: '.15rem' }}>Details for the complaint letter</h2>
              </div>
            </div>
            <p className="small muted" style={{ marginBottom: '.8rem' }}>
              These are the fields a bank reads first. Leave any you do not have as a gap; the letter shows a placeholder instead
              of inventing a number.
            </p>
            <div className="grid-2">
              <label className="field">
                <span className="label-text">Your bank</span>
                <input type="text" value={f.bankName} onChange={set('bankName')} placeholder="Bank name" />
              </label>
              <label className="field">
                <span className="label-text">Account or card number</span>
                <input type="text" value={f.accountNo} onChange={set('accountNo')} placeholder="XX4471" />
              </label>
              <label className="field">
                <span className="label-text">Transaction reference / UTR</span>
                <input type="text" value={f.utr} onChange={set('utr')} placeholder="412398771204" />
              </label>
              <label className="field">
                <span className="label-text">Beneficiary, merchant or VPA</span>
                <input type="text" value={f.merchant} onChange={set('merchant')} placeholder="craftstore@ybl" />
              </label>
              <label className="field">
                <span className="label-text">Your name</span>
                <input type="text" value={f.name} onChange={set('name')} placeholder="As on the bank record" />
              </label>
              <label className="field">
                <span className="label-text">Mobile number registered with the bank</span>
                <input type="text" value={f.mobile} onChange={set('mobile')} placeholder="Registered mobile" />
              </label>
            </div>
            <label className="field">
              <span className="label-text">Cybercrime acknowledgement number (if you already reported)</span>
              <input type="text" value={f.ncrpAck} onChange={set('ncrpAck')} placeholder="From cybercrime.gov.in or 1930" />
            </label>
          </div>

          <div className="row">
            <button type="submit" className="btn btn-primary">
              {initial ? 'Save the facts' : 'Work out my route'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>

      <aside className="side">
        <div className="card">
          <span className="eyebrow">Live read</span>
          {preview ? (
            <>
              <h3 style={{ marginTop: '.35rem' }}>{preview.c.title}</h3>
              <p className="small muted" style={{ marginTop: '.35rem' }}>
                {preview.c.blurb}
              </p>
              <hr className="divider" />
              <dl className="kv">
                <dt>Liability rule</dt>
                <dd>{preview.regime === '2026' ? 'From 1 January 2027 directions' : 'Directions in force now'}</dd>
                <dt>Report by</dt>
                <dd>
                  {fmt(preview.window)}
                  {preview.assumed && <span className="tiny muted"> (counted from the transaction date)</span>}
                </dd>
              </dl>
              {preview.c.conflict && (
                <div className="notice notice-warn" style={{ marginTop: '.8rem' }}>
                  Your description also fits <strong>{preview.c.conflict.title.toLowerCase()}</strong>. Check the answer above
                  before saving.
                </div>
              )}
            </>
          ) : (
            <p className="small muted" style={{ marginTop: '.5rem' }}>
              Pick what happened and a date and this panel shows the route the app would take, before you save anything.
            </p>
          )}
        </div>
        <div className="card" style={{ marginTop: '1rem' }}>
          <span className="eyebrow">Why the app asks</span>
          <p className="small muted" style={{ marginTop: '.4rem' }}>
            The reporting window and the liability cap depend on the transaction date, the channel and the account type. Where a
            fact changes the rule, the app asks for it rather than assuming, because a wrong deadline here costs real money.
          </p>
        </div>
      </aside>
    </div>
  )
}

function labelFor(f) {
  const s = SITUATIONS.find((x) => x.id === f.situation)
  return s ? s.label.slice(0, 58) : 'New case'
}
