import { RULES, REGIME_SWITCH_DATE, rule } from './rules.js'
import { ACCOUNT_TYPES, classify, INSTRUMENTS, SITUATIONS } from './classify.js'
import { addDays, addWorkingDays, diffDays, dueLabel, fmt, inr, iso, toDate, today } from './dates.js'

// Every piece of copy the engine emits carries a key (k) and the values it
// needs (p), so the same plan can be read out in Tamil or Hindi. The English
// text stays here as the fallback: if a translation is missing the screen
// still says something true.

export function regimeFor(txnDate) {
  const t = toDate(txnDate)
  const sw = toDate(REGIME_SWITCH_DATE)
  return t && t >= sw ? '2026' : '2025'
}

function capFor(accountType) {
  const t = ACCOUNT_TYPES.find((a) => a.id === accountType)
  return t ? t.cap : null
}

function reportBasis(facts) {
  const alert = toDate(facts.alertDate)
  const txn = toDate(facts.txnDate)
  return alert ? { date: alert, assumed: false } : { date: txn, assumed: true }
}

function step(id, title, actor, detail, opts = {}) {
  return {
    id,
    k: opts.k || `st.${id}`,
    p: opts.p || null,
    title,
    actor,
    detail,
    due: opts.due || null,
    ruleId: opts.ruleId || null,
    missed: opts.missed || null,
    missedK: opts.missedK || null,
    note: opts.note || null,
    noteK: opts.noteK || null,
    optional: !!opts.optional,
    done: !!opts.done,
  }
}

export function buildPlan(facts) {
  const code = facts.classification || classify(facts).code
  const txn = toDate(facts.txnDate)
  const reported = facts.reportedToBank === 'yes' ? toDate(facts.reportDate) || today() : null
  const regime = regimeFor(facts.txnDate)
  const isUpi = facts.instrument === 'upi'
  const isCard = facts.instrument === 'card'
  const chargebackChannel = isUpi || isCard
  const cap = capFor(facts.accountType)
  const basis = reportBasis(facts)
  const steps = []
  const sources = new Set()
  let liability = null

  const reportWindow = regime === '2026' ? addDays(txn, 5) : addWorkingDays(basis.date, 3)
  const reportWindowLabel =
    regime === '2026'
      ? 'five calendar days from the transaction'
      : 'three working days from the bank\u2019s alert'

  if (code === 'unauthorised' || code === 'social-engineering') {
    sources.add(regime === '2026' ? 'rbi-2026-amendment' : 'rbi-rbcd-2025')
    sources.add('rbi-2017')
    sources.add('ncrp')
    if (chargebackChannel) sources.add('npci-chargeback-window')

    const reportedInTime = reported && reported <= reportWindow
    liability = {
      regime,
      tone: reportedInTime ? 'ok' : reported ? 'warn' : 'danger',
      titleK: `lb.${code}.${regime}.${reportedInTime ? 'ok' : reported ? 'late' : 'none'}.title`,
      title: reportedInTime
        ? 'On the reporting you have, your liability should be zero'
        : reported
        ? 'Reported late: the bank decides, and the cap may apply'
        : 'Not reported yet: the clock is running and it decides who pays',
      lineKs: (regime === '2026' ? ['l1', 'l2', 'l3', 'l4'] : ['l1', 'l2', 'l3', 'l4', 'l5']).map(
        (x) => `lb.${code}.${regime}.${x}`
      ),
      lines:
        regime === '2026'
          ? [
              'Zero liability if the fraud was caused by the bank\u2019s own negligence, whether or not you reported it.',
              'Zero liability if the money was taken by a third party and you reported to the bank within five calendar days of the transaction.',
              'Reported later than five calendar days: your share is set by the bank\u2019s own policy.',
              'Losses up to \u20b950,000 can attract a one-time compensation of 85% of the net loss, capped at \u20b925,000, if you also reported on the cybercrime portal within five days.',
            ]
          : [
              'Zero liability if the fraud was caused by the bank\u2019s own negligence, whether or not you reported it.',
              'Zero liability if the money was taken by a third party and you notified the bank within three working days of its alert.',
              cap
                ? `Notified in four to seven working days: you bear the lower of the transaction value and ${inr(cap)}.`
                : 'Notified in four to seven working days: you bear the lower of the transaction value and the cap for your account type (up to \u20b925,000).',
              'Notified after seven working days: your share is set by the bank\u2019s board-approved policy.',
              'The burden of proving that you were liable sits on the bank.',
            ],
      lineParams: regime === '2026' ? null : { cap: cap ? inr(cap) : '' },
      assumption: basis.assumed
        ? 'The bank\u2019s alert date was not given, so the window was counted from the transaction date. If the alert came later, your window is later too.'
        : null,
    }

    steps.push(
      step(
        'bank-complaint',
        'Register the complaint with your bank',
        'You',
        'Call the bank\u2019s fraud line, or use the report link on its app or website, and ask for a complaint number and the date it was registered. Block the card or UPI ID in the same call. Quote that the transaction was not authorised by you.',
        {
          k: `st.bankComplaint.${regime}`,
          p: { window: reportWindowLabel },
          due: reportWindow,
          ruleId: regime === '2026' ? 'rbi-2026-amendment' : 'rbi-rbcd-2025',
          done: !!reported,
          missed:
            'Past this window the bank sets your share under its own board-approved policy, and the zero-liability rule stops applying.',
          note: `Window: ${reportWindowLabel}.`,
          noteK: `st.bankComplaint.note.${regime}`,
        }
      ),
      step(
        'cybercrime',
        'Report on the cybercrime portal or call 1930',
        'You',
        'File the financial-fraud complaint at cybercrime.gov.in or dial 1930. Keep the acknowledgement number: the bank asks for it, and the 2026 compensation needs it.',
        {
          k: `st.cybercrime.${regime}`,
          due: regime === '2026' ? addDays(txn, 5) : null,
          ruleId: 'ncrp',
          missed:
            'The money moves between accounts within hours. A late report rarely recovers it, and from 2027 the one-time compensation needs a portal report within five days.',
          note: regime === '2026' ? 'Five calendar days, for the compensation to stay available.' : 'No statutory deadline. Speed is the whole point.',
          noteK: `st.cybercrime.note.${regime}`,
        }
      ),
      step(
        'shadow-reversal',
        'The bank credits you provisionally',
        'Your bank',
        regime === '2026'
          ? 'A provisional credit of the disputed amount, value-dated to the transaction, within five calendar days of your notification.'
          : 'A provisional credit of the disputed amount within 10 working days of your notification, without waiting for any insurance settlement.',
        {
          k: `st.shadow.${regime}`,
          due: reported ? (regime === '2026' ? addDays(reported, 5) : addWorkingDays(reported, 10)) : null,
          ruleId: regime === '2026' ? 'rbi-2026-amendment' : 'rbi-2017',
          missed:
            'If it does not arrive, say so in writing to the bank and keep the date. It becomes part of your Ombudsman complaint.',
        }
      )
    )

    if (chargebackChannel) {
      steps.push(
        step(
          'chargeback',
          `Ask your bank to raise a ${isUpi ? 'UPI chargeback' : 'card chargeback'} with the beneficiary bank`,
          'Your bank',
          isUpi
            ? 'You cannot file this yourself. Tell your bank, in writing, that you want a chargeback raised in the UPI dispute system for the transaction reference below, and ask for the chargeback reference number.'
            : 'Ask your bank to raise a chargeback under the card network rules. Ask which network window applies to your card, because the cut-off is set by the network and by the bank.',
          {
            k: `st.chargeback.${isUpi ? 'upi' : 'card'}`,
            due: addDays(txn, 45),
            ruleId: 'npci-chargeback-window',
            missed: 'Outside the window the chargeback cannot be raised at all, and only the bank complaint route is left.',
            note: isUpi
              ? '45 days from the transaction date is the working outer limit. The fraud sub-code window may be longer, but do not rely on it.'
              : 'Card network windows are usually longer than 45 days. Get the bank\u2019s cut-off in writing.',
            noteK: `st.chargeback.note.${isUpi ? 'upi' : 'card'}`,
          }
        )
      )
    }

    steps.push(
      step(
        'bank-decision',
        'The bank finishes its investigation',
        'Your bank',
        regime === '2026'
          ? 'A written decision on liability, with reasons if it rejects the claim, within 45 calendar days of your complaint for a domestic transaction (60 days if the money went abroad).'
          : 'A written decision on liability within 90 days of your complaint. If the bank cannot decide in that time it still has to pay you, and it must give reasons if it rejects the claim.',
        {
          k: `st.decision.${regime}`,
          due: reported ? addDays(reported, regime === '2026' ? 45 : 90) : null,
          ruleId: regime === '2026' ? 'rbi-2026-amendment' : 'rbi-2017',
          missed: 'This is the deadline that opens the Ombudsman door. Note the date it passed.',
        }
      ),
      step(
        'ombudsman',
        'Escalate to the RBI Ombudsman',
        'RBI Ombudsman',
        'File at cms.rbi.org.in once the bank\u2019s window has passed without a decision, or as soon as you have a decision you disagree with. Attach the complaint, the bank\u2019s reply, and the cybercrime acknowledgement.',
        {
          k: 'st.ombudsman',
          due: reported ? addDays(addDays(reported, regime === '2026' ? 45 : 90), 90) : null,
          ruleId: 'rbios-2026',
          missed: 'Miss this and the Ombudsman will reject the complaint as time-barred. Your remaining route is a court or the consumer commission.',
          note: 'You must file within 90 days of the bank\u2019s deadline passing, or of its last letter, whichever is later.',
          noteK: 'st.ombudsman.note',
        }
      )
    )
  }

  if (code === 'goods-not-delivered') {
    sources.add('npci-chargeback-window')
    sources.add('ncrp')
    sources.add('nch')
    liability = {
      regime,
      tone: 'warn',
      titleK: 'lb.goods.title',
      title: 'This is not a liability claim, it is a chargeback',
      lineKs: ['lb.goods.l1', 'lb.goods.l2', 'lb.goods.l3'],
      lines: [
        'You authorised the payment, so the unauthorised-transaction liability rules do not apply and the bank will not treat this as fraud against your account.',
        'The route is a chargeback for goods or services not delivered, raised by your bank with the merchant\u2019s bank.',
        'The bank will want proof that you chased the merchant first. Keep the order confirmation and your messages.',
      ],
      assumption: null,
    }

    steps.push(
      step('merchant', 'Ask the merchant in writing, once, and keep it', 'You', 'Email or message the seller: order number, amount, date, what was promised, what happened. Ask for a refund or a delivery date. This message is the evidence that the bank and the consumer forum will ask for.', {
        k: 'st.merchant.goods',
        ruleId: null,
        note: 'No statutory deadline. The paper trail is the point.',
        noteK: 'st.merchant.note',
      }),
      step('chargeback', 'Raise the dispute with your bank as "goods or services not delivered"', 'Your bank', 'Use the dispute option in the app or write to the bank. Give the order number, the merchant, the amount and the date, and attach your messages to the merchant.', {
        k: 'st.chargeback.goods',
        due: addDays(txn, 45),
        ruleId: 'npci-chargeback-window',
        missed: 'Outside the window the chargeback is gone, and the merchant route is all that is left.',
        note: isCard ? 'Card network windows are usually longer. Ask the bank for its cut-off in writing.' : '45 days from the payment date is the working outer limit for UPI.',
        noteK: `st.chargeback.note.${isCard ? 'card' : 'upi'}`,
      }),
      step('cybercrime', 'Report it if the seller was a scam, not a slow shop', 'You', 'A fake website, a social-media ad with no real business behind it, or a seller who has vanished is a cyber fraud. File at cybercrime.gov.in or call 1930 and quote the acknowledgement to your bank.', {
        k: 'st.cybercrime.goods',
        ruleId: 'ncrp',
        optional: true,
      }),
      step('consumer', 'Take the seller to the consumer route', 'You', 'The National Consumer Helpline (1915) is free and sits before litigation. It works on real businesses; it does not recover money from a fake seller.', {
        k: 'st.consumer',
        ruleId: 'nch',
        optional: true,
      }),
      step('ombudsman', 'Ombudsman, if the bank mishandles the dispute', 'RBI Ombudsman', 'The Ombudsman hears complaints about the bank\u2019s handling of your dispute, not about the merchant. File at cms.rbi.org.in after 30 days without a reply, or with a reply you can show is wrong.', {
        k: 'st.ombudsman.goods',
        due: reported ? addDays(reported, 30) : null,
        ruleId: 'rbios-2026',
        optional: true,
        note: 'Only if the bank itself failed you: no decision, a decision with no reasons, or a chargeback not raised.',
        noteK: 'st.ombudsman.goods.note',
      })
    )
  }

  if (code === 'duplicate-charge') {
    sources.add('npci-chargeback-window')
    sources.add('rbi-2019-tat')
    liability = {
      regime,
      tone: 'warn',
      titleK: 'lb.dup.title',
      title: 'Two debits, two possible causes',
      lineKs: ['lb.dup.l1', 'lb.dup.l2', 'lb.dup.l3'],
      lines: [
        'A duplicate processing error (the same payment taken twice) is a chargeback, and you should get one of them back.',
        'A retry that never reversed is a failed transaction, which has its own auto-reversal clock and \u20b9100 a day compensation.',
        'Ask the bank which of the two it is treating your case as. The deadline that applies depends on the answer.',
      ],
      assumption: null,
    }
    steps.push(
      step('merchant', 'Ask the merchant or app for the duplicate refund', 'You', 'Send the two transaction references and ask them to reverse the second debit. This is often the fastest fix and costs nothing.', { k: 'st.merchant.dup', ruleId: null }),
      step('chargeback', 'Dispute the duplicate with your bank', 'Your bank', 'Raise it as a duplicate charge. Give both references and the single order or invoice they relate to.', {
        k: 'st.chargeback.dup',
        due: addDays(txn, 45),
        ruleId: 'npci-chargeback-window',
        missed: 'Outside the window the chargeback cannot be raised.',
      }),
      step('tat', 'If the second debit came from a retry, use the failed-transaction clock', 'Your bank', 'A payment that timed out and was retried can leave a debit behind. That is a failed transaction: auto-reversal inside the channel clock, then \u20b9100 a day.', {
        k: 'st.tat.dup',
        due: addDays(txn, 5),
        ruleId: 'rbi-2019-tat',
        missed: 'Compensation of \u20b9100 a day starts the day after the clock, and it is owed without a claim.',
      }),
      step('ombudsman', 'Ombudsman if the bank does not resolve it', 'RBI Ombudsman', 'File at cms.rbi.org.in after 30 days without a reply, or with a reply that ignores one of the two debits.', {
        k: 'st.ombudsman.dup',
        due: addDays(txn, 30),
        ruleId: 'rbios-2026',
        optional: true,
      })
    )
  }

  if (code === 'wrong-beneficiary') {
    sources.add('npci-chargeback-window')
    sources.add('npci-184b')
    liability = {
      regime,
      tone: 'danger',
      titleK: 'lb.wrong.title',
      title: 'Nobody owes you a reversal here',
      lineKs: ['lb.wrong.l1', 'lb.wrong.l2', 'lb.wrong.l3'],
      lines: [
        'You authorised the payment. It is not an unauthorised transaction, so the zero-liability rules do not apply.',
        'The bank can only ask the beneficiary\u2019s bank to hold the money and ask their customer to agree to return it. It cannot take it back.',
        'If the recipient refuses, the route is a civil claim, or a police complaint if they refuse to return money they know is not theirs.',
      ],
      assumption: null,
    }
    steps.push(
      step('bank-complaint', 'Tell your bank immediately and ask for a hold request', 'You', 'Call and write the same day. Ask the bank to raise a request with the beneficiary bank to put a hold on the credit, and to give you the reference for that request.', {
        k: 'st.bankComplaint.wrong',
        ruleId: null,
        note: 'No statutory deadline, but the money is spendable from the moment it lands.',
        noteK: 'st.bankComplaint.wrong.note',
      }),
      step('chargeback', 'Ask for a good-faith chargeback', 'Your bank', 'Ask the bank to raise a good-faith chargeback. Since 15 July 2025 the bank can push through a genuine one that the system rejected automatically, without asking NPCI for permission.', {
        k: 'st.chargeback.wrong',
        due: addDays(txn, 45),
        ruleId: 'npci-184b',
        missed: 'Outside the window only the bank request and the civil route are left.',
      }),
      step('cybercrime', 'Report it only if it was fraud, not a typo', 'You', 'A fake QR code, a fake seller or a "wrong number" trick is fraud: file at cybercrime.gov.in or call 1930. A genuine typo is not a police matter.', {
        k: 'st.cybercrime.wrong',
        ruleId: 'ncrp',
        optional: true,
      }),
      step('civil', 'If the recipient refuses', 'You', 'A written demand through a lawyer, then a civil suit for money had and received. Keep the bank\u2019s reference numbers: they identify the account that received the money.', {
        k: 'st.civil',
        ruleId: null,
        optional: true,
      })
    )
  }

  if (code === 'failed-transaction') {
    sources.add('rbi-2019-tat')
    sources.add('rbios-2026')
    const tatDays = facts.instrument === 'upi' && facts.merchant ? 5 : facts.instrument === 'upi' ? 1 : 5
    const tatDate = addDays(txn, tatDays)
    const tatStr = fmt(tatDate)
    liability = {
      regime,
      tone: 'ok',
      titleK: 'lb.failed.title',
      title: 'The money is yours; the only question is when',
      lineKs: ['lb.failed.l1', 'lb.failed.l2', 'lb.failed.l3'],
      lines: [
        `Auto-reversal is due by ${tatStr}: ${tatDays === 1 ? 'T+1' : 'T+5'} for this channel.`,
        'Past that date \u20b9100 a day is payable to you, and the bank has to pay it on its own, without waiting for you to claim.',
        'This is not a liability question at all. The transaction failed, so there is nothing for you to be liable for.',
      ],
      lineParams: { date: tatStr, days: tatDays === 1 ? 'T+1' : 'T+5' },
      assumption: null,
    }
    steps.push(
      step('wait', `Wait for the auto-reversal until ${tatStr}`, 'Your bank', 'The reversal is supposed to happen without you doing anything. Note the date it was due.', {
        k: 'st.wait',
        p: { date: tatStr },
        due: tatDate,
        ruleId: 'rbi-2019-tat',
        missed: 'Nothing breaks at this date: it is the point where compensation starts.',
      }),
      step('compensation', 'If it has not come back, claim the \u20b9100 a day', 'Your bank', 'Write to the bank quoting the circular: the reversal was due by the date above, the \u20b9100 a day is payable from the next day, and it is payable without a claim. Ask for the date it will be credited.', {
        k: 'st.compensation',
        due: addDays(tatDate, 1),
        ruleId: 'rbi-2019-tat',
        missed: 'The compensation keeps running while the money stays with the bank.',
      }),
      step('nodal', 'Escalate inside the bank', 'Your bank', 'Ask for the nodal officer for customer grievances, and put the same facts in writing so there is a dated record.', {
        k: 'st.nodal',
        due: addDays(tatDate, 10),
        ruleId: null,
        optional: true,
      }),
      step('ombudsman', 'Ombudsman', 'RBI Ombudsman', 'File at cms.rbi.org.in after 30 days without a reply, or with a reply that refuses the compensation.', {
        k: 'st.ombudsman.failed',
        due: addDays(tatDate, 30),
        ruleId: 'rbios-2026',
        optional: true,
      })
    )
  }

  const plan = {
    code,
    meta: classify(facts),
    regime,
    steps,
    liability,
    sources: Array.from(sources),
    checklist: checklistFor(code, facts),
    letters: lettersFor(facts, code, { regime, reportWindow, cap, isUpi, isCard }),
  }
  return plan
}

function checklistFor(code, facts) {
  const common = [
    { id: 'txn-ref', label: 'Transaction reference / UTR number (from the SMS or the statement)' },
    { id: 'stmt', label: 'Statement line or SMS alert showing the debit' },
    { id: 'id', label: 'Your ID proof, if the bank asks for it in writing' },
  ]
  const byCode = {
    unauthorised: [
      { id: 'complaint-no', label: 'Bank complaint number and the date it was registered' },
      { id: 'ncrp-ack', label: 'Cybercrime portal acknowledgement number' },
      { id: 'device', label: 'Your phone number registered with the bank, and the device the app was on' },
      { id: 'no-otp', label: 'A line stating you did not receive or share any OTP for this transaction' },
    ],
    'social-engineering': [
      { id: 'complaint-no', label: 'Bank complaint number and the date it was registered' },
      { id: 'ncrp-ack', label: 'Cybercrime portal acknowledgement number' },
      { id: 'caller', label: 'Caller number, message, link or handle you were contacted on' },
      { id: 'screens', label: 'Screenshots of the conversation, the link, or the app you were asked to install' },
      { id: 'uninstall', label: 'Confirmation that the app was uninstalled and the screen-sharing session ended' },
    ],
    'goods-not-delivered': [
      { id: 'order', label: 'Order confirmation, invoice or booking reference' },
      { id: 'msgs', label: 'Your messages to the seller and any reply' },
      { id: 'promise', label: 'The delivery date or promise that was broken' },
      { id: 'ncrp-ack', label: 'Cybercrime acknowledgement, if the seller was a scam' },
    ],
    'duplicate-charge': [
      { id: 'both', label: 'Both transaction references, and the single order they relate to' },
      { id: 'invoice', label: 'Invoice or order showing one payment was due' },
      { id: 'complaint-no', label: 'Bank complaint number, if you have already called' },
    ],
    'wrong-beneficiary': [
      { id: 'vpa', label: 'The UPI ID or account number you actually sent it to' },
      { id: 'intended', label: 'The UPI ID or account number you meant to send it to' },
      { id: 'complaint-no', label: 'Bank reference for the hold request to the beneficiary bank' },
    ],
    'failed-transaction': [
      { id: 'stmt', label: 'Statement line showing the debit and no matching credit' },
      { id: 'app', label: 'Screenshot of the failure message in the app' },
      { id: 'complaint-no', label: 'Bank complaint number, once you have raised it' },
    ],
  }
  const extra = byCode[code] || []
  const seen = new Set()
  return [...extra, ...common].filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)))
}
function lettersFor(facts, code, ctx) {
  const amount = facts.amount ? inr(facts.amount) : '[\u20b9amount]'
  const txnDate = facts.txnDate ? fmt(toDate(facts.txnDate)) : '[date of transaction]'
  const bank = facts.bankName || '[bank name]'
  const utr = facts.utr || '[transaction reference / UTR]'
  const acct = facts.accountNo || '[account number]'
  const mobile = facts.mobile || '[mobile number registered with the bank]'
  const merchant = facts.merchant || '[merchant or recipient]'
  const complaintNo = facts.complaintNo || '[bank complaint number]'
  const ncrp = facts.ncrpAck || '[cybercrime acknowledgement number]'
  const name = facts.name || '[your name]'
  const todayStr = fmt(today())

  const subjectByCode = {
    unauthorised: `Complaint of an unauthorised electronic transaction of ${amount} on ${txnDate}`,
    'social-engineering': `Complaint of a fraudulent electronic transaction of ${amount} on ${txnDate}`,
    'goods-not-delivered': `Dispute for goods not delivered: ${amount} paid on ${txnDate}`,
    'duplicate-charge': `Complaint of a duplicate debit of ${amount} on ${txnDate}`,
    'wrong-beneficiary': `Request to recall ${amount} credited to a wrong beneficiary on ${txnDate}`,
    'failed-transaction': `Complaint of a failed transaction of ${amount} on ${txnDate} that was debited`,
  }

  const basisByCode = {
    unauthorised:
      ctx.regime === '2026'
        ? `Under section D of the Reserve Bank of India (Commercial Banks - Responsible Business Conduct) Directions, 2025, as amended by the Third Amendment Directions, 2026 (RBI/2026-27/167), a customer has zero liability for a fraudulent electronic banking transaction caused by a third-party breach where it is reported within five calendar days of its occurrence. This transaction falls inside that window.`
        : `Under section D of the Reserve Bank of India (Commercial Banks - Responsible Business Conduct) Directions, 2025 (which restates RBI circular DBR.No.Leg.BC.78/09.07.005/2017-18 of 6 July 2017), a customer has zero liability for an unauthorised transaction caused by a third-party breach where it is notified within three working days of the bank's alert, and the burden of proving customer liability lies on the bank.`,
    'social-engineering':
      ctx.regime === '2026'
        ? `Under the Third Amendment Directions, 2026 (RBI/2026-27/167), a transaction executed by a customer by granting approval under coercion or duress from a third party, or using credentials obtained through fraudulent means, is a fraudulent electronic banking transaction. I reported within five calendar days of its occurrence and I therefore claim zero liability.`
        : `I did not intend this payment and I was deceived into it. I am reporting it as soon as I understood what had happened. The burden of proving that I was negligent lies on the bank, and any loss after my report today is the bank's under section D of the Directions.`,
    'goods-not-delivered': `I paid for goods that were never delivered. I have asked the merchant in writing and had no satisfactory response. I am asking the bank to raise a chargeback with the merchant's bank for goods or services not delivered.`,
    'duplicate-charge': `A single payment was debited twice. The two debits relate to one order. I am asking for the duplicate debit to be reversed or for a chargeback to be raised.`,
    'wrong-beneficiary': `This payment was made by me, to the wrong beneficiary, by mistake. I am not claiming it was unauthorised. I am asking the bank to raise a request with the beneficiary bank to hold the credit and seek the recipient's consent to return it.`,
    'failed-transaction': `The transaction failed and the amount was still debited. Under RBI circular DPSS.CO.PD No.629/02.01.014/2019-20 dated 20 September 2019, auto-reversal was due within the turnaround time for this channel, and \u20b9100 per day is payable for the delay without any claim from me.`,
  }

  const askByCode = {
    unauthorised: [
      'reverse the transaction and credit the amount to my account with value dating as of the transaction date;',
      'confirm the date by which your investigation will be completed;',
      'send me your decision in writing, with reasons if the claim is rejected.',
    ],
    'social-engineering': [
      'reverse the transaction and credit the amount to my account with value dating as of the transaction date;',
      'treat this as a fraudulent electronic banking transaction, not as a payment I authorised;',
      'send me your decision in writing, with reasons if the claim is rejected.',
    ],
    'goods-not-delivered': [
      'raise a chargeback with the merchant\u2019s bank for goods or services not delivered;',
      'confirm the chargeback reference number and the date it was raised;',
      'tell me the date by which I will hear the outcome.',
    ],
    'duplicate-charge': [
      'reverse the duplicate debit;',
      'if the second debit came from a retry that did not reverse, treat it as a failed transaction and pay the compensation due;',
      'confirm in writing which of the two you are treating it as.',
    ],
    'wrong-beneficiary': [
      'raise a request with the beneficiary bank to place a hold on the credit and seek the recipient\u2019s consent to return the amount;',
      'give me the reference number for that request;',
      'tell me in writing if the recipient refuses.',
    ],
    'failed-transaction': [
      'credit the amount that was debited;',
      'pay the compensation of \u20b9100 per day due from the day after the turnaround time;',
      'confirm the date on which both will be credited.',
    ],
  }

  const bankLetter = `To
The Grievance Redressal Officer
${bank}
[branch and address]

Date: ${todayStr}

Subject: ${subjectByCode[code]}

${facts.complaintNo ? `Reference: complaint ${facts.complaintNo}${facts.reportDate ? `, registered on ${fmt(toDate(facts.reportDate))}` : ''}` : 'Reference: [bank complaint number, if already registered]'}

Sir / Madam,

1. I hold an account with your bank numbered ${acct}, registered to mobile number ${mobile}.

2. On ${txnDate}, ${amount} was debited from that account. The transaction reference is ${utr}. The beneficiary shown was ${merchant}.

3. What happened: ${facts.story ? facts.story.trim() : '[describe what happened in two or three sentences]'}

4. ${basisByCode[code]}

5. I therefore request that you:
${askByCode[code].map((line, i) => `   (${String.fromCharCode(97 + i)}) ${line}`).join('\n')}

6. I have reported this on the National Cyber Crime Reporting Portal under acknowledgement ${ncrp}.

7. Please register this as a complaint and give me the complaint number and the date of registration. If I do not receive a decision within the time allowed by the Reserve Bank's directions, I will take the matter to the RBI Ombudsman.

Yours faithfully,

${name}
${mobile}
[email address]

Enclosures: statement line showing the debit; SMS alert; ${code === 'goods-not-delivered' ? 'order confirmation and messages with the merchant; ' : ''}cybercrime acknowledgement.`

  const ncrpSummary = `On ${txnDate}, ${amount} was debited from my ${bank} account ${acct} in a transaction I did not authorise. The transaction reference is ${utr} and the beneficiary shown was ${merchant}. ${
    facts.story ? facts.story.trim() : '[what happened, in the order it happened]'
  } I reported it to my bank on ${facts.reportDate ? fmt(toDate(facts.reportDate)) : '[date]'} and my bank complaint number is ${complaintNo}. I am reporting it here so that the receiving account can be flagged and the funds held.`

  const ombudsmanLetter = `To
The RBI Ombudsman
(through cms.rbi.org.in)

Date: ${todayStr}

Subject: Complaint against ${bank} for ${code === 'failed-transaction' ? 'failing to reverse a failed transaction' : 'failing to resolve a fraudulent transaction complaint'} - ${amount} debited on ${txnDate}

1. I complained to ${bank} on ${facts.reportDate ? fmt(toDate(facts.reportDate)) : '[date]'}, complaint number ${complaintNo}.

2. The complaint was that ${amount} was debited on ${txnDate} in transaction ${utr}. ${facts.story ? facts.story.trim() : '[what happened]'}

3. ${basisByCode[code]}

4. ${
    ctx.regime === '2026'
      ? 'The bank was required to decide the complaint within 45 calendar days of receiving it and has not done so.'
      : 'The bank was required to resolve the complaint and establish liability within 90 days of receiving it and has not done so.'
  }

5. I ask the Ombudsman to direct the bank to reverse the transaction, to pay the compensation due, and to pay compensation for the deficiency in service.

6. I have attached the complaint to the bank, its reply (if any), the statement showing the debit, and the cybercrime acknowledgement ${ncrp}.

Yours faithfully,

${name}
${mobile}
[address]`

  return { bank: bankLetter, ncrp: ncrpSummary, ombudsman: ombudsmanLetter }
}


export { RULES, rule, SITUATIONS, INSTRUMENTS, ACCOUNT_TYPES, diffDays, dueLabel, iso }
