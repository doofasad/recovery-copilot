import { useMemo, useState } from 'react'
import { INSTRUMENTS, SITUATIONS, classify, guessSituation } from '../engine/classify.js'
import { addDays, fmtShort, inr, iso, toDate, today } from '../engine/dates.js'
import { useSpeech } from '../lib/useSpeech.js'
import Mic from './Mic.jsx'
import { useT } from '../i18n/index.js'

// The whole intake is taps. The only thing typed is the amount, and even that
// is a big number pad. Voice is offered on the one screen where words help.

const TOTAL = 6

const QUICK_WHEN = [
  { days: 0, key: 'intake.when.today' },
  { days: 1, key: 'intake.when.yesterday' },
  { days: 3, key: 'intake.when.fewdays' },
  { days: 7, key: 'intake.when.lastweek' },
]

const NUMBERS = { what: 1, how: 2, amount: 3, when: 4, alert: 5, alertWhen: 5, told: 6, reportWhen: 6 }

function stepList(f) {
  const s = ['what', 'how', 'amount', 'when', 'alert']
  if (f.alert === 'yes') s.push('alertWhen')
  s.push('told')
  if (f.told === 'yes') s.push('reportWhen')
  return s
}

function fromInitial(initial) {
  if (!initial) return { situation: '', instrument: '', amount: '', txnDate: '', alert: '', alertDate: '', told: '', reportDate: '' }
  return {
    situation: initial.situation || '',
    instrument: initial.instrument || '',
    amount: initial.amount ? String(initial.amount) : '',
    txnDate: initial.txnDate || '',
    alert: initial.alertDate ? 'yes' : '',
    alertDate: initial.alertDate || '',
    told: initial.reportedToBank === 'yes' ? 'yes' : '',
    reportDate: initial.reportDate || '',
  }
}

function Opt({ title, sub, selected, onClick, big }) {
  return (
    <button
      type="button"
      className={`opt${big ? ' opt-big' : ''}${selected ? ' sel' : ''}`}
      onClick={onClick}
      aria-pressed={!!selected}
    >
      <span className="opt-title">{title}</span>
      {sub ? <span className="opt-sub">{sub}</span> : null}
    </button>
  )
}

export default function Intake({ onSave, onCancel, initial }) {
  const { t } = useT()
  const [f, setF] = useState(() => fromInitial(initial))
  const [step, setStep] = useState('what')
  const [picking, setPicking] = useState(false)
  const [draft, setDraft] = useState(() => (initial && initial.txnDate) || iso(today()))
  const [err, setErr] = useState('')
  const [proposal, setProposal] = useState(null)

  const steps = stepList(f)
  const idx = steps.indexOf(step)
  const number = NUMBERS[step] || 1

  const speech = useSpeech((text) => {
    const id = guessSituation(text)
    setProposal({ id, text })
  })

  function goNext(from, patch) {
    const next = { ...f, ...(patch || {}) }
    const list = stepList(next)
    const i = list.indexOf(from)
    setF(next)
    setErr('')
    if (i < 0 || i >= list.length - 1) {
      finish(next)
      return
    }
    setStep(list[i + 1])
    setPicking(false)
    window.scrollTo({ top: 0 })
  }

  function back() {
    const i = steps.indexOf(step)
    if (i <= 0) {
      onCancel && onCancel()
      return
    }
    setStep(steps[i - 1])
    setPicking(false)
    setErr('')
    window.scrollTo({ top: 0 })
  }

  function finish(state) {
    const amount = Number(state.amount)
    if (!state.situation) {
      setStep('what')
      return
    }
    if (!amount) {
      setStep('amount')
      setErr(t('intake.amount.err'))
      return
    }
    if (!state.txnDate) {
      setStep('when')
      return
    }
    const facts = {
      ...(initial || {}),
      situation: state.situation,
      instrument: state.instrument,
      amount,
      txnDate: state.txnDate,
      alertDate: state.alert === 'yes' ? state.alertDate || '' : '',
      reportedToBank: state.told === 'yes' ? 'yes' : 'not-yet',
      reportDate: state.told === 'yes' ? state.reportDate || '' : '',
      accountType: (initial && initial.accountType) || 'unsure',
    }
    facts.classification = classify(facts).code
    const s = SITUATIONS.find((x) => x.id === state.situation)
    facts.label = `${s ? s.label : 'My case'} · ${inr(amount)}`
    onSave(facts)
  }

  function setAmount(e) {
    const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 9)
    setF((s) => ({ ...s, amount: digits }))
    setErr('')
  }

  const amountNumber = Number(f.amount) || 0
  const whenOptions = useMemo(
    () => QUICK_WHEN.map((q) => ({ ...q, iso: iso(addDays(today(), -q.days)) })),
    []
  )
  const alertOptions = useMemo(() => {
    const base = toDate(f.txnDate) || today()
    return [
      { iso: iso(base), key: 'intake.alertWhen.same' },
      { iso: iso(addDays(base, 1)), key: 'intake.alertWhen.next' },
      { iso: iso(addDays(base, 3)), key: 'intake.alertWhen.fewdays' },
      { iso: '', key: 'intake.alertWhen.dunno', sub: 'intake.alertWhen.dunnoSub' },
    ]
  }, [f.txnDate])

  return (
    <div className="screen">
      <div className="wizard-top">
        {idx > 0 ? (
          <button type="button" className="back" onClick={back}>
            <span aria-hidden="true">←</span> {t('intake.back')}
          </button>
        ) : (
          <span />
        )}
        <span className="step-count">{t('intake.step', { n: number, total: TOTAL })}</span>
      </div>
      <div className="progress" aria-hidden="true">
        {Array.from({ length: TOTAL }).map((_, i) => (
          <span key={i} className={i < number ? 'on' : ''} />
        ))}
      </div>

      {step === 'what' && (
        <>
          <h1 className="q-title">{t('intake.what.title')}</h1>
          <p className="q-help">{t('intake.what.help')}</p>
          <div className="opts two">
            {SITUATIONS.map((s) => (
              <Opt
                key={s.id}
                big
                title={t(`sit.${s.id}.title`, null, s.label)}
                sub={t(`sit.${s.id}.sub`, null, s.sub)}
                selected={f.situation === s.id || (proposal && proposal.id === s.id)}
                onClick={() => goNext('what', { situation: s.id })}
              />
            ))}
          </div>

          {speech.supported && (
            <div className="voice">
              {!proposal && (
                <button
                  type="button"
                  className={`mic${speech.listening ? ' on' : ''}`}
                  onClick={() => (speech.listening ? speech.stop() : speech.start())}
                >
                  <Mic listening={speech.listening} />
                  {speech.listening ? t('intake.voice.stop') : t('intake.voice.start')}
                </button>
              )}
              {speech.listening && speech.text && <p className="voice-heard">{speech.text}</p>}
              {speech.error && <p className="voice-error">{t(speech.error)}</p>}
              {proposal && (
                <div className="proposal">
                  <p className="proposal-said">{t('intake.voice.said', { text: proposal.text })}</p>
                  {proposal.id ? (
                    <>
                      <p className="proposal-q">{t('intake.voice.closest')}</p>
                      <p className="proposal-opt">
                        {t(`sit.${proposal.id}.title`, null, SITUATIONS.find((s) => s.id === proposal.id).label)}
                      </p>
                      <div className="row">
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => {
                            const id = proposal.id
                            setProposal(null)
                            goNext('what', { situation: id })
                          }}
                        >
                          {t('intake.voice.yes')}
                        </button>
                        <button type="button" className="btn" onClick={() => setProposal(null)}>
                          {t('intake.voice.no')}
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="proposal-q">{t('intake.voice.unknown')}</p>
                      <button type="button" className="btn" onClick={() => setProposal(null)}>
                        {t('intake.voice.pick')}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {step === 'how' && (
        <>
          <h1 className="q-title">{t('intake.how.title')}</h1>
          <p className="q-help">{t('intake.how.help')}</p>
          <div className="opts two">
            {INSTRUMENTS.map((i) => (
              <Opt
                key={i.id}
                title={t(`ins.${i.id}.title`, null, i.label)}
                sub={t(`ins.${i.id}.sub`, null, i.sub)}
                selected={f.instrument === i.id}
                onClick={() => goNext('how', { instrument: i.id })}
              />
            ))}
          </div>
        </>
      )}

      {step === 'amount' && (
        <>
          <h1 className="q-title">{t('intake.amount.title')}</h1>
          <p className="q-help">{t('intake.amount.help')}</p>
          <div className={`amount-wrap${err ? ' err' : ''}`}>
            <span className="rupee" aria-hidden="true">
              ₹
            </span>
            <input
              className="amount-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              autoFocus
              aria-label={t('intake.amount.aria')}
              placeholder="0"
              value={f.amount}
              onChange={setAmount}
              onKeyDown={(e) => {
                if (e.key === 'Enter') goNext('amount')
              }}
            />
          </div>
          {amountNumber > 0 && <p className="amount-word">{inr(amountNumber)}</p>}
          {err && <p className="field-err">{err}</p>}
          <button type="button" className="btn btn-primary btn-block" onClick={() => goNext('amount')}>
            {t('intake.continue')}
          </button>
        </>
      )}

      {step === 'when' && (
        <>
          <h1 className="q-title">{t('intake.when.title')}</h1>
          <p className="q-help">{t('intake.when.help')}</p>
          <div className="opts">
            {whenOptions.map((o) => (
              <Opt
                key={o.days}
                title={t(o.key)}
                sub={fmtShort(toDate(o.iso))}
                selected={!picking && f.txnDate === o.iso}
                onClick={() => goNext('when', { txnDate: o.iso })}
              />
            ))}
          </div>
          {!picking ? (
            <button type="button" className="btn btn-block btn-quiet" onClick={() => setPicking(true)}>
              {t('intake.when.exact')}
            </button>
          ) : (
            <div className="date-pick">
              <label className="field">
                <span className="label-text">{t('intake.when.label')}</span>
                <input type="date" value={draft} max={iso(today())} onChange={(e) => setDraft(e.target.value)} />
              </label>
              <button type="button" className="btn btn-primary btn-block" onClick={() => goNext('when', { txnDate: draft })}>
                {t('intake.when.use')}
              </button>
            </div>
          )}
        </>
      )}

      {step === 'alert' && (
        <>
          <h1 className="q-title">{t('intake.alert.title')}</h1>
          <p className="q-help">{t('intake.alert.help')}</p>
          <div className="opts">
            <Opt big title={t('intake.alert.yes')} selected={f.alert === 'yes'} onClick={() => goNext('alert', { alert: 'yes' })} />
            <Opt big title={t('intake.alert.no')} selected={f.alert === 'no'} onClick={() => goNext('alert', { alert: 'no' })} />
          </div>
        </>
      )}

      {step === 'alertWhen' && (
        <>
          <h1 className="q-title">{t('intake.alertWhen.title')}</h1>
          <p className="q-help">{t('intake.alertWhen.help')}</p>
          <div className="opts">
            {alertOptions.map((o) => (
              <Opt
                key={o.key}
                title={t(o.key)}
                sub={o.iso ? fmtShort(toDate(o.iso)) : t(o.sub)}
                selected={f.alertDate === o.iso}
                onClick={() => goNext('alertWhen', { alertDate: o.iso })}
              />
            ))}
          </div>
        </>
      )}

      {step === 'told' && (
        <>
          <h1 className="q-title">{t('intake.told.title')}</h1>
          <p className="q-help">{t('intake.told.help')}</p>
          <div className="opts">
            <Opt
              big
              title={t('intake.told.yes')}
              selected={f.told === 'yes'}
              onClick={() => goNext('told', { told: 'yes' })}
            />
            <Opt big title={t('intake.told.no')} selected={f.told === 'no'} onClick={() => goNext('told', { told: 'no' })} />
          </div>
        </>
      )}

      {step === 'reportWhen' && (
        <>
          <h1 className="q-title">{t('intake.report.title')}</h1>
          <p className="q-help">{t('intake.report.help')}</p>
          <div className="opts">
            {QUICK_WHEN.map((q) => {
              const value = iso(addDays(today(), -q.days))
              return (
                <Opt
                  key={q.days}
                  title={t(q.key)}
                  sub={fmtShort(toDate(value))}
                  selected={!picking && f.reportDate === value}
                  onClick={() => goNext('reportWhen', { reportDate: value })}
                />
              )
            })}
          </div>
          {!picking ? (
            <button type="button" className="btn btn-block btn-quiet" onClick={() => setPicking(true)}>
              {t('intake.when.exact')}
            </button>
          ) : (
            <div className="date-pick">
              <label className="field">
                <span className="label-text">{t('intake.report.label')}</span>
                <input type="date" value={draft} max={iso(today())} onChange={(e) => setDraft(e.target.value)} />
              </label>
              <button type="button" className="btn btn-primary btn-block" onClick={() => goNext('reportWhen', { reportDate: draft })}>
                {t('intake.when.use')}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
