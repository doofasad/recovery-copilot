// The classifier is a decision tree over the answers, not a model. Every branch
// records why it fired so the screen can show the reasoning rather than a
// mysterious label.

export const SITUATIONS = [
  {
    id: 'money-moved',
    label: 'Money went out that I did not send',
    sub: 'I did not pay, and I did not share any PIN or code.',
  },
  {
    id: 'tricked',
    label: 'Someone tricked me into sending money',
    sub: 'A call, a message, a fake link, or a QR code.',
  },
  {
    id: 'not-delivered',
    label: 'I paid and got nothing',
    sub: 'The seller did not deliver, or stopped replying.',
  },
  {
    id: 'duplicate',
    label: 'I was charged twice',
    sub: 'One payment was taken two times.',
  },
  {
    id: 'wrong-recipient',
    label: 'I sent it to the wrong person',
    sub: 'A wrong number, or a typo in the UPI ID.',
  },
  {
    id: 'failed-debited',
    label: 'A payment failed but my money left',
    sub: 'The payment did not go through and the money was still taken.',
  },
]

export const INSTRUMENTS = [
  { id: 'upi', label: 'A UPI app', sub: 'PhonePe, Google Pay, Paytm, or any UPI app' },
  { id: 'card', label: 'A debit or credit card', sub: 'Online, or in a shop' },
  { id: 'netbanking', label: 'My bank website or app', sub: 'A transfer made from net banking' },
  { id: 'atm', label: 'A cash machine (ATM)', sub: 'Cash that did not come out' },
  { id: 'wallet', label: 'A wallet or prepaid card', sub: 'Wallet balance or a prepaid card' },
  { id: 'unknown', label: 'I am not sure', sub: 'Your bank can tell you when you call' },
]

export const ACCOUNT_TYPES = [
  { id: 'sb', label: 'Savings account', cap: 10000 },
  { id: 'bsbd', label: 'Basic savings / BSBD account', cap: 5000 },
  { id: 'current', label: 'Current or cash-credit account', cap: 25000 },
  { id: 'cc-low', label: 'Credit card, limit up to \u20b95 lakh', cap: 10000 },
  { id: 'cc-high', label: 'Credit card, limit above \u20b95 lakh', cap: 25000 },
  { id: 'unsure', label: 'Not sure', cap: null },
]

export const CASE_TYPES = {
  unauthorised: {
    code: 'unauthorised',
    title: 'Unauthorised transaction',
    blurb:
      'Money moved without your authority. The bank has to prove you were at fault, and your liability depends on how fast you reported it.',
    routes: ['Bank complaint', 'NPCI chargeback (UPI)', 'Cybercrime report', 'RBI Ombudsman'],
  },
  'social-engineering': {
    code: 'social-engineering',
    title: 'Fraud by deception (you were tricked into approving or sharing)',
    blurb:
      'You authorised the payment, but only because someone lied to you. This is the hardest category: the bank will look at whether you were careless, and the answer changes on 1 January 2027.',
    routes: ['Bank complaint', 'NPCI chargeback (UPI)', 'Cybercrime report', 'RBI Ombudsman'],
  },
  'goods-not-delivered': {
    code: 'goods-not-delivered',
    title: 'Paid, goods or service not delivered',
    blurb:
      'You authorised the payment to a merchant and the merchant did not deliver. The bank dispute is a chargeback, not a liability claim.',
    routes: ['Merchant in writing', 'Chargeback through your bank', 'Cybercrime report (if a scam)', 'Consumer helpline'],
  },
  'duplicate-charge': {
    code: 'duplicate-charge',
    title: 'Duplicate charge',
    blurb:
      'Two debits for one payment. Either a duplicate processing error, which is a chargeback, or a retry that never reversed, which is a failed transaction.',
    routes: ['Merchant refund', 'Chargeback through your bank', 'Failed-transaction clock'],
  },
  'wrong-beneficiary': {
    code: 'wrong-beneficiary',
    title: 'Money sent to the wrong beneficiary',
    blurb:
      'You made the payment, so this is not an unauthorised transaction and the liability rules do not apply. Recovery depends on the other person agreeing to return it.',
    routes: ['Bank request to the beneficiary bank', 'Good-faith chargeback', 'Cybercrime report (only if it was fraud)'],
  },
  'failed-transaction': {
    code: 'failed-transaction',
    title: 'Failed transaction that debited your account',
    blurb:
      'The payment never completed. There is a fixed auto-reversal clock for the channel, and \u20b9100 a day is owed to you past it, automatically.',
    routes: ['Auto-reversal clock', 'Bank complaint', 'RBI Ombudsman'],
  },
}

// Keyword hints only. They never override an answer the person gave; they can
// only raise a flag for the screen to show.
const HINTS = [
  { re: /\botp\b|\bpin\b|\bcvv\b|screen shar|anydesk|teamviewer|remote access|installed an app/i, code: 'social-engineering', why: 'the description mentions an OTP, PIN or an app you were asked to install' },
  { re: /duplicate|twice|double (debit|charge)|two debits/i, code: 'duplicate-charge', why: 'the description mentions being charged twice' },
  { re: /not delivered|never (arrived|came)|no delivery|seller (stopped|is not)|refund pending/i, code: 'goods-not-delivered', why: 'the description mentions a seller who did not deliver' },
  { re: /failed|declined|timed out|reversed|pending/i, code: 'failed-transaction', why: 'the description mentions a payment that failed or is stuck' },
  { re: /wrong (number|account|upi)|by mistake|typo/i, code: 'wrong-beneficiary', why: 'the description mentions a mistaken transfer' },
  { re: /did not (make|authorise|authorize)|never (made|did)|unknown (debit|transaction)|unauthori[sz]ed/i, code: 'unauthorised', why: 'the description says the transaction was not yours' },
]

export function classify(facts) {
  const situation = facts.situation
  const map = {
    'money-moved': 'unauthorised',
    tricked: 'social-engineering',
    'not-delivered': 'goods-not-delivered',
    duplicate: 'duplicate-charge',
    'wrong-recipient': 'wrong-beneficiary',
    'failed-debited': 'failed-transaction',
  }
  let code = map[situation] || 'unauthorised'
  const reasons = []

  const situationMeta = SITUATIONS.find((s) => s.id === situation)
  reasons.push({
    kind: 'answer',
    text: `You said: ${situationMeta ? situationMeta.label.toLowerCase() : 'money left your account'}.`,
  })

  if (facts.instrument && facts.instrument !== 'unknown') {
    const inst = INSTRUMENTS.find((i) => i.id === facts.instrument)
    reasons.push({
      kind: 'answer',
      text: `Channel: ${inst ? inst.label : facts.instrument}. ${
        ['upi', 'card'].includes(facts.instrument)
          ? 'A chargeback through the bank is available for this channel.'
          : 'Chargeback rules are written for UPI and card; the bank complaint still applies.'
      }`,
    })
  } else {
    reasons.push({ kind: 'gap', text: 'Channel not given yet, so the chargeback step is shown as conditional.' })
  }

  const story = `${facts.story || ''} ${facts.sms || ''}`
  const hinted = HINTS.filter((h) => h.re.test(story))
  let conflict = null
  if (hinted.length && !hinted.some((h) => h.code === code)) {
    conflict = {
      code: hinted[0].code,
      why: hinted[0].why,
      title: CASE_TYPES[hinted[0].code].title,
    }
    reasons.push({
      kind: 'conflict',
      text: `Your description suggests ${CASE_TYPES[hinted[0].code].title.toLowerCase()} because ${hinted[0].why}. Your answer was used; check that it is right.`,
    })
  } else if (hinted.length) {
    reasons.push({ kind: 'support', text: `The description supports this: ${hinted[0].why}.` })
  }

  const confidence = conflict ? 'check' : facts.situation && facts.instrument && facts.instrument !== 'unknown' ? 'high' : 'medium'

  return { code, ...CASE_TYPES[code], reasons, conflict, confidence }
}

// Reading a spoken sentence back into one of the six options. This never
// decides anything on its own: the screen shows the match and the person
// confirms it with one tap.
const SPOKEN_HINTS = [
  {
    id: 'wrong-recipient',
    re: /wrong (number|person|account|upi|id)|by mistake|typo|mistakenly|instead of (him|her|them|the)|sent it to the wrong/i,
  },
  {
    id: 'duplicate',
    re: /twice|two times|double|duplicate|charged again|debited again|two debits|again and again/i,
  },
  {
    id: 'failed-debited',
    re: /failed|declined|did not go through|didn.t go through|timed out|not completed|recharge fail|money still (left|gone)|deducted but/i,
  },
  {
    id: 'not-delivered',
    re: /not deliver|never (came|arrived|received)|did not (deliver|send|arrive)|no delivery|stopped (replying|responding)|seller|shop|order|refund|product/i,
  },
  {
    id: 'tricked',
    re: /trick|scam|fraud|otp|pin|cvv|password|caller|called me|phone call|screen shar|anydesk|teamviewer|remote|fake|link|qr code|whatsapp|telegram|instagram|told me|promised|invest|job|lottery|refund me/i,
  },
  {
    id: 'money-moved',
    re: /did not (send|pay|make|approve|authorise|authorize)|never (sent|paid|made)|not mine|without my|unauthori|unknown|i don.t know|no idea|don.t recognize/i,
  },
]

export function guessSituation(text) {
  const t = String(text || '')
  if (!t.trim()) return null
  let best = null
  for (const h of SPOKEN_HINTS) {
    const hits = (t.match(new RegExp(h.re.source, 'gi')) || []).length
    if (hits && (!best || hits > best.hits)) best = { id: h.id, hits }
  }
  return best ? best.id : null
}
