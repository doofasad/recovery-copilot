import { addDays, iso, today } from './dates.js'

// Sample cases. Fictional names, a fictional bank, no real personal data.
// Dates are generated relative to the day the app is first opened so the
// clocks always look live.
export function sampleCases() {
  const t = today()
  return [
    {
      id: 'sample-a',
      sample: true,
      label: 'UPI debit I did not make',
      createdAt: new Date().toISOString(),
      progress: { steps: {}, checklist: {} },
      facts: {
        name: 'Sample case A',
        story:
          'At 09:14 I got an SMS from the bank saying Rs 18,500 was debited by UPI to a VPA I have never paid. My phone was with me and I did not approve anything. I called the bank the same morning, blocked UPI and got a complaint number.',
        sms: 'Rs.18,500.00 debited from A/c XX4471 on 15-12-26 to VPA craftstore@ybl (UPI Ref 412398771204).',
        situation: 'money-moved',
        instrument: 'upi',
        txnDate: iso(addDays(t, -9)),
        alertDate: iso(addDays(t, -9)),
        amount: 18500,
        reportedToBank: 'yes',
        reportDate: iso(addDays(t, -8)),
        complaintNo: 'NB/2026/884213',
        ncrpAck: '',
        bankName: 'Northline Bank',
        merchant: 'craftstore@ybl',
        utr: '412398771204',
        accountNo: 'XX4471',
        mobile: '',
        accountType: 'sb',
        classification: 'unauthorised',
      },
    },
    {
      id: 'sample-b',
      sample: true,
      label: 'Sneakers paid for, never delivered',
      createdAt: new Date().toISOString(),
      progress: { steps: {}, checklist: {} },
      facts: {
        name: 'Sample case B',
        story:
          'I paid Rs 4,299 on a UPI QR from an Instagram shoe seller on 13 November. He promised delivery in a week, then stopped replying to messages and blocked me.',
        sms: 'Rs.4,299.00 debited from A/c XX4471 on 13-11-26 to VPA solesneakers@axl (UPI Ref 411877230911).',
        situation: 'not-delivered',
        instrument: 'upi',
        txnDate: iso(addDays(t, -41)),
        alertDate: '',
        amount: 4299,
        reportedToBank: 'not-yet',
        reportDate: '',
        complaintNo: '',
        ncrpAck: '',
        bankName: 'Northline Bank',
        merchant: 'solesneakers@axl',
        utr: '411877230911',
        accountNo: 'XX4471',
        mobile: '',
        accountType: 'sb',
        classification: 'goods-not-delivered',
      },
    },
    {
      id: 'sample-c',
      sample: true,
      label: 'Recharge failed, money still gone',
      createdAt: new Date().toISOString(),
      progress: { steps: {}, checklist: {} },
      facts: {
        name: 'Sample case C',
        story:
          'A Rs 499 mobile recharge on the bank app showed "transaction failed" but the money left my account and never came back. No recharge was done.',
        sms: 'Rs.499.00 debited from A/c XX4471 on 18-12-26 to MOBILE RECHARGE (UPI Ref 412855900117).',
        situation: 'failed-debited',
        instrument: 'upi',
        txnDate: iso(addDays(t, -6)),
        alertDate: '',
        amount: 499,
        reportedToBank: 'not-yet',
        reportDate: '',
        complaintNo: '',
        ncrpAck: '',
        bankName: 'Northline Bank',
        merchant: 'Mobile recharge',
        utr: '412855900117',
        accountNo: 'XX4471',
        mobile: '',
        accountType: 'sb',
        classification: 'failed-transaction',
      },
    },
  ]
}
