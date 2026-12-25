// Grievance addresses, each read from the bank's own website on the date
// below. Nothing here is from memory: a bank whose address could not be read
// on its own site is not in this list, and the app says so instead of
// inventing one.
//
// Read on 25 December 2026.

export const BANKS_CHECKED_ON = '2026-12-25'

export const BANKS = [
  {
    id: 'sbi',
    name: 'State Bank of India',
    email: 'pno@sbi.co.in',
    src: 'sbi.co.in - Contact Us, Principal Nodal Officer: "pno@sbi.co.in"',
  },
  {
    id: 'hdfc',
    name: 'HDFC Bank',
    email: 'grievance.redressal@hdfcbank.com',
    src: 'hdfcbank.com - grievance redressal contact published by the bank',
  },
  {
    id: 'icici',
    name: 'ICICI Bank',
    email: 'customer.care@icicibank.com',
    src: 'icicibank.com - Write to us',
  },
  {
    id: 'axis',
    name: 'Axis Bank',
    email: 'nodal.officer@axisbank.com',
    src: 'axisbank.com - grievance escalation matrix',
  },
  {
    id: 'kotak',
    name: 'Kotak Mahindra Bank',
    email: 'pno@kotak.com',
    src: 'kotak.bank.in - grievance redressal, Principal Nodal Officer',
  },
  {
    id: 'pnb',
    name: 'Punjab National Bank',
    email: 'care@pnb.co.in',
    src: 'pnbindia.in - customer care and grievance redressal policy',
  },
  {
    id: 'bob',
    name: 'Bank of Baroda',
    email: 'cs.ho@bankofbaroda.com',
    src: 'bankofbaroda.in - redressal of complaints, Head Office',
  },
  {
    id: 'canara',
    name: 'Canara Bank',
    email: 'hocss1@canarabank.com',
    src: 'canarabank.com - contact us, Head Office customer service',
  },
]

export function bankById(id) {
  return BANKS.find((b) => b.id === id) || null
}
