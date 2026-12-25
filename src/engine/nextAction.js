import { addDays, diffDays, fmt, inr, toDate, today } from './dates.js'

// One next action, in plain words, for the result screen.
//
// The route itself lives in plan.js and does not change here: this file only
// picks the first thing the person has to do and says it the way a person
// would say it. Every line carries a key so it can be read out in Tamil or
// Hindi; the English text is the fallback.

const DEADLINE_LABEL = {
  'bank-complaint': ['dl.bankComplaint', 'Last day to tell your bank'],
  cybercrime: ['dl.cybercrime', 'Last day to report it to the police portal'],
  chargeback: ['dl.chargeback', 'Last day to ask for a chargeback'],
  'shadow-reversal': ['dl.shadow', 'Your bank must credit you by'],
  'bank-decision': ['dl.decision', 'Your bank must decide by'],
  ombudsman: ['dl.ombudsman', 'Last day to go to the Ombudsman'],
  wait: ['dl.wait', 'The money must be back by'],
  tat: ['dl.tat', 'The money must be back by'],
  compensation: ['dl.compensation', 'Compensation starts on'],
  merchant: ['dl.merchant', 'No fixed deadline'],
}

export function daysKey(due) {
  const d = diffDays(today(), due)
  if (d > 0) return { k: 'days.left', p: { n: d }, en: `${d} ${d === 1 ? 'day' : 'days'} left` }
  if (d === 0) return { k: 'days.today', p: null, en: 'today' }
  const n = Math.abs(d)
  return { k: 'days.late', p: { n }, en: `${n} ${n === 1 ? 'day' : 'days'} late` }
}

function copyFor(step, facts, plan) {
  const amount = inr(facts.amount)
  const when = toDate(facts.txnDate) ? fmt(toDate(facts.txnDate)) : 'that day'
  const p = { amount, when }
  const code = plan.code

  if (step.id === 'bank-complaint') {
    if (code === 'wrong-beneficiary') {
      return {
        titleK: 'na.bankHold.title',
        title: 'Call your bank now and ask them to hold the money',
        detailK: 'na.bankHold.detail',
        detail: 'The money can be spent the moment it lands. Ask your bank to send a hold request to the other bank, and ask for the reference number.',
        scriptK: 'na.bankHold.script',
        script: `I sent ${amount} to the wrong account on ${when} by mistake. Please ask the other bank to hold that money and ask their customer to send it back. What is the reference number for that request?`,
        p,
      }
    }
    if (code === 'social-engineering') {
      return {
        titleK: 'na.bankTricked.title',
        title: 'Call your bank and say you were tricked',
        detailK: 'na.bankTricked.detail',
        detail: 'Tell them you did not mean to pay and that someone tricked you. Ask them to block it and to give you a complaint number.',
        scriptK: 'na.bankTricked.script',
        script: `On ${when}, ${amount} left my account because someone tricked me. I did not mean to pay them. Please block it and register a complaint. What is my complaint number?`,
        p,
      }
    }
    return {
      titleK: 'na.bankFraud.title',
      title: 'Call your bank and report it as fraud',
      detailK: 'na.bankFraud.detail',
      detail: 'Tell them you did not make this payment. Ask them to block it and to give you a complaint number.',
      scriptK: 'na.bankFraud.script',
      script: `On ${when}, ${amount} left my account and I did not make that payment. Please block it and register a complaint. What is my complaint number?`,
      p,
    }
  }

  if (step.id === 'cybercrime') {
    return {
      titleK: 'na.cyber.title',
      title: 'Report it to the police portal',
      detailK: 'na.cyber.detail',
      detail: 'File it at cybercrime.gov.in or call 1930. It takes about ten minutes. Keep the number they give you, because your bank will ask for it.',
      p,
    }
  }

  if (step.id === 'chargeback') {
    return {
      titleK: 'na.chargeback.title',
      title: 'Ask your bank to raise a chargeback',
      detailK: 'na.chargeback.detail',
      detail: 'Say you want a chargeback for this payment. Ask for the reference number and the date it was raised.',
      scriptK: 'na.chargeback.script',
      script: `Please raise a chargeback for the ${amount} payment on ${when}. Tell me the chargeback reference number and the date it was raised.`,
      p,
    }
  }

  if (step.id === 'merchant') {
    return {
      titleK: 'na.merchant.title',
      title: 'Message the seller once, and keep it',
      detailK: 'na.merchant.detail',
      detail: 'Ask for a refund or a delivery date in writing. Your bank will want to see that you tried.',
      scriptK: 'na.merchant.script',
      script: `I paid ${amount} on ${when} for my order. I have not received it. Please refund me or tell me the delivery date.`,
      p,
    }
  }

  if (step.id === 'wait') {
    return {
      titleK: 'na.wait.title',
      title: 'Nothing to do today',
      detailK: 'na.wait.detail',
      detail: `The money should come back on its own by ${fmt(step.due)}. If it is not there that day, call your bank.`,
      p: { ...p, date: fmt(step.due) },
    }
  }

  if (step.id === 'compensation') {
    return {
      titleK: 'na.comp.title',
      title: 'Ask for the ₹100 a day',
      detailK: 'na.comp.detail',
      detail: 'The money should be back by now. Write to your bank and ask for the ₹100 a day that is due from the day after the deadline.',
      scriptK: 'na.comp.script',
      script: `The ${amount} that failed on ${when} has not come back. Please credit it now, and pay the ₹100 a day that is due from the day after the deadline.`,
      p,
    }
  }

  if (step.id === 'ombudsman') {
    return {
      titleK: 'na.ombudsman.title',
      title: 'Complain to the RBI Ombudsman',
      detailK: 'na.ombudsman.detail',
      detail: 'Your bank has had its full time. Filing is free, and you can do it online.',
      p,
    }
  }

  return { titleK: `na.${step.id}.title`, title: step.title, detailK: `na.${step.id}.detail`, detail: step.detail, p }
}

export function nextAction(plan, facts, progress) {
  const marks = (progress && progress.steps) || {}
  const isDone = (s) => s.done || !!marks[s.id]
  const open = plan.steps.filter((s) => !isDone(s))

  if (!open.length) {
    return {
      kickerK: 'na.done.kicker',
      kicker: 'All done',
      titleK: 'na.done.title',
      title: 'You have done everything on your side',
      detailK: 'na.done.detail',
      detail:
        'Nothing is waiting on you now. Keep the complaint number and the dates. Open "What happens next" to see what the bank still has to do.',
      stepId: null,
    }
  }

  const userStep = open.find((s) => s.actor === 'You')
  let step = userStep || open[0]

  if (step.id === 'wait' && step.due && diffDays(today(), step.due) < 0) {
    const claim = open.find((s) => s.id === 'compensation')
    if (claim) step = claim
  }
  const dated = open.filter((s) => s.due).sort((a, b) => a.due - b.due)[0] || null
  const copy = copyFor(step, facts, plan)

  let deadline = null
  if (dated) {
    const late = diffDays(today(), dated.due) < 0
    const [labelK, labelEn] = DEADLINE_LABEL[dated.id] || ['dl.default', 'Deadline']
    const days = daysKey(dated.due)
    deadline = {
      labelK,
      label: labelEn,
      date: dated.due,
      textK: days.k,
      textP: days.p,
      text: days.en,
      late,
      noteK: late ? (step.id === 'compensation' ? 'dl.note.comp' : 'dl.note.late') : null,
      note: late
        ? step.id === 'compensation'
          ? 'The money is late. The ₹100 a day is owed from the day after the deadline.'
          : 'This date has passed. Do it today anyway, and ask the bank to confirm in writing what is still possible.'
        : null,
    }
  }

  return {
    kickerK: step.id === 'wait' ? 'na.forNow' : 'na.doNow',
    kicker: step.id === 'wait' ? 'For now' : 'Do this now',
    ...copy,
    deadline,
    stepId: step.actor === 'You' ? step.id : null,
    doneLabelK: 'na.doneButton',
    doneLabel: 'I have done this',
  }
}
