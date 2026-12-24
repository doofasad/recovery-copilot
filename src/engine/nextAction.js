import { addDays, diffDays, fmt, inr, toDate, today } from './dates.js'

// One next action, in plain words, for the result screen.
//
// The route itself lives in plan.js and does not change here: this file only
// picks the first thing the person has to do and says it the way a person
// would say it. Everything else (the full route, the citations) stays behind
// the "What happens next" tap.

const DEADLINE_LABEL = {
  'bank-complaint': 'Last day to tell your bank',
  cybercrime: 'Last day to report it to the police portal',
  chargeback: 'Last day to ask for a chargeback',
  'shadow-reversal': 'Your bank must credit you by',
  'bank-decision': 'Your bank must decide by',
  ombudsman: 'Last day to go to the Ombudsman',
  wait: 'The money must be back by',
  tat: 'The money must be back by',
  compensation: 'Compensation starts on',
  merchant: 'No fixed deadline',
}

function daysText(due) {
  const d = diffDays(today(), due)
  if (d > 0) return `${d} ${d === 1 ? 'day' : 'days'} left`
  if (d === 0) return 'today'
  const n = Math.abs(d)
  return `${n} ${n === 1 ? 'day' : 'days'} late`
}

function money(facts) {
  return inr(facts.amount)
}

function whenText(facts) {
  const d = toDate(facts.txnDate)
  return d ? fmt(d) : 'that day'
}

function copyFor(step, facts, plan) {
  const amount = money(facts)
  const when = whenText(facts)
  const code = plan.code

  if (step.id === 'bank-complaint') {
    if (code === 'wrong-beneficiary') {
      return {
        title: 'Call your bank now and ask them to hold the money',
        detail: 'The money can be spent the moment it lands. Ask your bank to send a hold request to the other bank, and ask for the reference number.',
        script: `I sent ${amount} to the wrong account on ${when} by mistake. Please ask the other bank to hold that money and ask their customer to send it back. What is the reference number for that request?`,
      }
    }
    if (code === 'social-engineering') {
      return {
        title: 'Call your bank and say you were tricked',
        detail: 'Tell them you did not mean to pay and that someone tricked you. Ask them to block it and to give you a complaint number.',
        script: `On ${when}, ${amount} left my account because someone tricked me. I did not mean to pay them. Please block it and register a complaint. What is my complaint number?`,
      }
    }
    return {
      title: 'Call your bank and report it as fraud',
      detail: 'Tell them you did not make this payment. Ask them to block it and to give you a complaint number.',
      script: `On ${when}, ${amount} left my account and I did not make that payment. Please block it and register a complaint. What is my complaint number?`,
    }
  }

  if (step.id === 'cybercrime') {
    return {
      title: 'Report it to the police portal',
      detail: 'File it at cybercrime.gov.in or call 1930. It takes about ten minutes. Keep the number they give you, because your bank will ask for it.',
      links: [
        { label: 'Call 1930', href: 'tel:1930' },
        { label: 'Open cybercrime.gov.in', href: 'https://cybercrime.gov.in/' },
      ],
    }
  }

  if (step.id === 'chargeback') {
    return {
      title: 'Ask your bank to raise a chargeback',
      detail: 'Say you want a chargeback for this payment. Ask for the reference number and the date it was raised.',
      script: `Please raise a chargeback for the ${amount} payment on ${when}. Tell me the chargeback reference number and the date it was raised.`,
    }
  }

  if (step.id === 'merchant') {
    return {
      title: 'Message the seller once, and keep it',
      detail: 'Ask for a refund or a delivery date in writing. Your bank will want to see that you tried.',
      script: `I paid ${amount} on ${when} for my order. I have not received it. Please refund me or tell me the delivery date.`,
    }
  }

  if (step.id === 'wait') {
    return {
      title: 'Nothing to do today',
      detail: `The money should come back on its own by ${fmt(step.due)}. If it is not there that day, call your bank.`,
    }
  }

  if (step.id === 'compensation') {
    return {
      title: 'Ask for the ₹100 a day',
      detail: 'The money should be back by now. Write to your bank and ask for the ₹100 a day that is due from the day after the deadline.',
      script: `The ${amount} that failed on ${when} has not come back. Please credit it now, and pay the ₹100 a day that is due from the day after the deadline.`,
    }
  }

  if (step.id === 'ombudsman') {
    return {
      title: 'Complain to the RBI Ombudsman',
      detail: 'Your bank has had its full time. Filing is free, and you can do it online.',
      links: [{ label: 'Open cms.rbi.org.in', href: 'https://cms.rbi.org.in/' }],
    }
  }

  return { title: step.title, detail: step.detail }
}

export function nextAction(plan, facts, progress) {
  const marks = (progress && progress.steps) || {}
  const isDone = (s) => s.done || !!marks[s.id]
  const open = plan.steps.filter((s) => !isDone(s))

  if (!open.length) {
    return {
      kicker: 'All done',
      title: 'You have done everything on your side',
      detail: 'Nothing is waiting on you now. Keep the complaint number and the dates. Open "What happens next" to see what the bank still has to do.',
      stepId: null,
    }
  }

  const userStep = open.find((s) => s.actor === 'You')
  let step = userStep || open[0]

  // A failed payment has nothing for the person to do while the auto-reversal
  // clock is still running. Once it has run out, waiting is no longer the
  // action: claiming the compensation is.
  if (step.id === 'wait' && step.due && diffDays(today(), step.due) < 0) {
    const claim = open.find((s) => s.id === 'compensation')
    if (claim) step = claim
  }
  const dated = open.filter((s) => s.due).sort((a, b) => a.due - b.due)[0] || null
  const copy = copyFor(step, facts, plan)

  let deadline = null
  if (dated) {
    const late = diffDays(today(), dated.due) < 0
    deadline = {
      label: DEADLINE_LABEL[dated.id] || 'Deadline',
      date: dated.due,
      text: daysText(dated.due),
      late,
      note: late
        ? step.id === 'compensation'
          ? 'The money is late. The ₹100 a day is owed from the day after the deadline.'
          : 'This date has passed. Do it today anyway, and ask the bank to confirm in writing what is still possible.'
        : null,
    }
  }

  return {
    kicker: step.id === 'wait' ? 'For now' : 'Do this now',
    ...copy,
    deadline,
    stepId: step.actor === 'You' ? step.id : null,
    doneLabel: 'I have done this',
  }
}
