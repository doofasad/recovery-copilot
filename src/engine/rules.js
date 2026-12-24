// Every rule the engine uses, with the source it came from.
//
// Grounding rule for this file: a number only appears here if it was read in a
// primary document. Where the primary document could not be opened from the
// build environment, the entry says so in `confidence` and the UI shows that
// warning next to the number instead of presenting it as settled.

export const CHECKED_ON = '2026-12-24'

// The 2017 liability framework was consolidated into section D of the RBI
// (Commercial Banks - Responsible Business Conduct) Directions, 2025. The
// consolidation is what applies to a transaction up to 31 Dec 2026. A
// replacement framework applies to transactions from 1 Jan 2027.
export const REGIME_SWITCH_DATE = '2027-01-01'

export const RULES = {
  'rbi-rbcd-2025': {
    id: 'rbi-rbcd-2025',
    issuer: 'Reserve Bank of India',
    title: 'Limiting liability of customers in unauthorised electronic banking transactions',
    ref: 'RBI (Commercial Banks - Responsible Business Conduct) Directions, 2025, section D (paras 64-76)',
    date: '2025-11-28',
    appliesTo: 'Electronic banking transactions up to 31 December 2026',
    url: 'https://www.rbi.org.in/scripts/BS_ViewMasDirections.aspx?id=13140',
    confidence: 'confirmed',
    quotes: [
      {
        text: 'A customer\u2019s entitlement to zero liability shall arise where the unauthorised transaction occurs in the following events: (1) Contributory fraud / negligence / deficiency on the part of the bank (irrespective of whether the transaction is reported by the customer or not). (2) Third party breach where the deficiency lies neither with the bank nor with the customer but lies elsewhere in the system, and the customer notifies the bank within three working days of receiving the communication from the bank regarding the unauthorised transaction.',
        cite: 'para 67',
      },
      {
        text: 'In cases where the loss is due to negligence by a customer, such as where she / he has shared the payment credentials, the customer will bear the entire loss until she / he reports the unauthorised transaction to the bank. Any loss occurring after the reporting of the unauthorised transaction shall be borne by the bank.',
        cite: 'para 68(1)',
      },
      {
        text: 'The number of working days mentioned in Table 2 shall be counted as per the working schedule of the home branch of the customer.',
        cite: 'para 69',
      },
    ],
    summary:
      'Zero liability if the bank was at fault, or if you report a third-party breach within three working days of the bank\u2019s alert. Report in four to seven working days and your liability is capped at a fixed amount per transaction. Report later than that and the bank\u2019s own board-approved policy decides.',
  },
  'rbi-2017': {
    id: 'rbi-2017',
    issuer: 'Reserve Bank of India',
    title: 'Customer protection - limiting liability of customers in unauthorised electronic banking transactions',
    ref: 'RBI/2017-18/15, DBR.No.Leg.BC.78/09.07.005/2017-18',
    date: '2017-07-06',
    appliesTo: 'Origin of the framework restated in the 2025 Directions',
    url: 'https://www.rbi.org.in/Scripts/FS_Notification.aspx?Id=11040',
    confidence: 'confirmed',
    quotes: [
      {
        text: 'a complaint is resolved and liability of the customer, if any, established within such time, as may be specified in the bank\u2019s Board approved policy, but not exceeding 90 days from the date of receipt of the complaint, and the customer is compensated as per provisions of paragraphs 6 to 9 above',
        cite: 'para 10(i)',
      },
      {
        text: 'On being notified by the customer, the bank shall credit (shadow reversal) the amount involved in the unauthorised electronic transaction to the customer\u2019s account within 10 working days from the date of such notification by the customer (without waiting for settlement of insurance claim, if any).',
        cite: 'para 9',
      },
      {
        text: 'The burden of proving customer liability in case of unauthorised electronic banking transactions shall lie on the bank.',
        cite: 'para 12',
      },
    ],
    summary:
      'The bank must put a provisional credit in your account within 10 working days of your complaint, and must finish its investigation and fix liability within 90 days. If it cannot, it still has to pay you. The burden of proving you were liable is on the bank.',
  },
  'rbi-2026-amendment': {
    id: 'rbi-2026-amendment',
    issuer: 'Reserve Bank of India',
    title: 'Revised framework for limiting customer liability in fraudulent electronic banking transactions',
    ref: 'RBI/2026-27/167, DOR.MCS.REC.No.130/01-01-032/2026-27, Third Amendment Directions, 2026',
    date: '2026-06-24',
    appliesTo: 'Electronic banking transactions on or after 1 January 2027',
    url: 'https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=13543',
    confidence: 'confirmed',
    quotes: [
      {
        text: 'A customer shall be entitled to zero liability and reversal of the transaction in cases of third-party breach where the customer reports the unauthorised fraudulent EBT to the bank within five calendar days from the date of its occurrence. In cases of third-party breach reported to the bank after five calendar days, the customer\u2019s liability shall be determined as per the bank\u2019s policy.',
        cite: 'para 76M',
      },
      {
        text: 'this timeline shall not exceed 45 calendar days from the date of receipt of the complaint by the bank in case of a complaint arising out of domestic fraudulent EBT(s) and 60 calendar days from the date of receipt of the complaint by the bank in case of a complaint arising out of cross-border fraudulent EBT(s)',
        cite: 'para 76Q',
      },
      {
        text: 'A bona fide victim, being an individual person, including a sole proprietor, and having lodged a complaint involving gross loss of an amount up to \u20b950,000 on account of fraudulent EBT(s) ... shall be compensated 85 per cent of the net loss amount ... or \u20b925,000, whichever is less, once during her / his lifetime',
        cite: 'para 76T(1)',
      },
      {
        text: 'Fraudulent electronic banking transaction (Fraudulent EBT) means an EBT executed by a third-party using the credentials obtained from the customer through fraudulent means or executed by the customer by granting approval under coercion or duress from the third-party',
        cite: 'para 4(15A)',
      },
    ],
    summary:
      'From 1 January 2027: zero liability if you report a third-party breach within five calendar days of the transaction (not three working days from the alert). The bank must finish within 45 days for a domestic transaction. Losses up to \u20b950,000 can attract a one-time compensation of 85% of the net loss, capped at \u20b925,000.',
  },
  'rbi-2019-tat': {
    id: 'rbi-2019-tat',
    issuer: 'Reserve Bank of India',
    title: 'Harmonisation of turnaround time and customer compensation for failed transactions',
    ref: 'RBI/2019-20/67, DPSS.CO.PD No.629/02.01.014/2019-20',
    date: '2019-09-20',
    appliesTo: 'Failed transactions that were debited (payment did not complete)',
    url: 'https://www.rbi.org.in/commonman/Upload/English/Notification/PDFs/CIRCULAR677EC931A7A65E4D99AA957D8E85BC0A2A.PDF',
    confidence: 'confirmed',
    quotes: [
      {
        text: 'Account debited but the beneficiary account is not credited (transfer of funds). If unable to credit the beneficiary account, auto reversal (R) by the Beneficiary bank latest on T + 1 day. \u20b9100/- per day if delay is beyond T + 1 day.',
        cite: 'Annex, item 4(a), UPI',
      },
      {
        text: 'Account debited but transaction confirmation not received at merchant location (payment to merchant). Auto-reversal within T + 5 days. \u20b9100/- per day if delay is beyond T + 5 days.',
        cite: 'Annex, item 4(b), UPI',
      },
      {
        text: 'Wherever financial compensation is involved, the same shall be effected to the customer\u2019s account suo moto, without waiting for a complaint or claim from the customer.',
        cite: 'para 5',
      },
    ],
    summary:
      'A failed transaction has a fixed reversal clock that depends on the channel: next day for a UPI transfer, five days for a merchant payment, card payment or ATM. Past that clock the bank owes \u20b9100 a day, automatically, without you having to claim it.',
  },
  'npci-chargeback-window': {
    id: 'npci-chargeback-window',
    issuer: 'NPCI',
    title: 'Window for a customer to raise a UPI chargeback',
    ref: 'UPI operating circular No. 198/2023-24 (21 June 2024), effective 25 July 2024',
    date: '2024-06-21',
    appliesTo: 'UPI transactions',
    url: 'https://www.npci.org.in/uploads/UPI_OC_No_184_B_FY_2025_26_Addendum_to_OC_184_Modification_in_UPI_chargeback_rules_and_procedures_34dea7d620.pdf',
    confidence: 'uncertain',
    uncertainty:
      'The 45-day figure comes from compliance summaries of circular 198/2023-24, not from the circular itself: NPCI\u2019s own PDF did not open from here. The fraud sub-code window may still be 90 days under the baseline circular. Treat 45 days as the outer limit and act well inside it.',
    quotes: [
      {
        text: 'The window for the customer to raise chargeback has been revised to 45 days uniformly for all categories. The revised TAT shall be operationalised from July 25, 2024.',
        cite: 'summary of NPCI/UPI/OC No.198/2023-24, quoted by two compliance services',
      },
    ],
    summary:
      'You do not raise a UPI chargeback yourself. Your bank or payment app raises it with the beneficiary bank on your instruction, and it has to be raised inside the NPCI window, which is 45 days from the transaction date.',
  },
  'npci-184a': {
    id: 'npci-184a',
    issuer: 'NPCI',
    title: 'Fraud chargebacks exempt from the per-customer chargeback caps',
    ref: 'NPCI/UPI/OC No. 184A/2024-25',
    date: '2025-03-12',
    appliesTo: 'UPI chargebacks on fraudulent transactions',
    url: 'https://avantiscdnprodstorage.blob.core.windows.net/legalupdatedocs/40443/NPCI-issued-a-notification-Addendum-to-OC-184-Modification-in-UPI-chargeback-rules-and-procedures-MAR142025.pdf',
    confidence: 'confirmed',
    quotes: [
      {
        text: 'basis the member banks feedback we are exempting capping of 10 chargebacks (IFSC + Account Number) and 5 chargebacks (Payer VPA to Payee VPA) for chargebacks raised on fraudulent transactions.',
        cite: 'circular text',
      },
    ],
    summary:
      'If your bank says you have hit a chargeback limit, fraud chargebacks are exempt from those caps since 15 March 2025. Worth quoting.',
  },
  'npci-184b': {
    id: 'npci-184b',
    issuer: 'NPCI',
    title: 'Good-faith chargebacks when the system auto-declines a chargeback',
    ref: 'NPCI/UPI/OC No. 184B/2025-26',
    date: '2025-06-20',
    appliesTo: 'UPI chargebacks rejected by the system for cap breaches',
    url: 'https://www.npci.org.in/uploads/UPI_OC_No_184_B_FY_2025_26_Addendum_to_OC_184_Modification_in_UPI_chargeback_rules_and_procedures_34dea7d620.pdf',
    confidence: 'confirmed',
    quotes: [
      {
        text: 'NPCI has simplified the process by allowing issuing/remitting bank to raise chargeback which are rejected due to negative chargeback rule, the good faith dispute has been named as RGNB (Remitting bank raising good faith negative chargeback).',
        cite: 'circular text, effective 15 July 2025',
      },
    ],
    summary:
      'Since 15 July 2025 a bank can push through a genuine chargeback that the system rejected automatically, without asking NPCI for permission. Useful when the answer is "the system rejected it".',
  },
  ncrp: {
    id: 'ncrp',
    issuer: 'Ministry of Home Affairs (I4C)',
    title: 'National Cyber Crime Reporting Portal and helpline 1930',
    ref: 'cybercrime.gov.in / Citizen Financial Cyber Fraud Reporting and Management System',
    date: '2019-08-30',
    appliesTo: 'Any financial cyber fraud, including UPI and card fraud',
    url: 'https://cybercrime.gov.in/',
    confidence: 'confirmed',
    quotes: [
      {
        text: 'Any victim of financial cyber fraud can dial helpline number 1930 or report the incident on National Cybercrime Reporting Portal (www.cybercrime.gov.in).',
        cite: 'NCRP citizen reporting instructions',
      },
      {
        text: 'A bank shall, from time to time, advise its customers to report any fraudulent EBT to the bank and also lodge a complaint through National Cyber Crime Reporting Portal or National Cyber Crime Helpline (1930) at the earliest.',
        cite: 'RBI Third Amendment Directions, 2026, para 76G',
      },
    ],
    summary:
      'The 1930 helpline and the portal are how a fraudulent debit is put in front of the banks and police quickly enough to freeze the money. There is no statutory deadline to report, but the money moves fast and the RBI rules now expect you to report there as well as to the bank.',
  },
  'rbios-2026': {
    id: 'rbios-2026',
    issuer: 'Reserve Bank of India',
    title: 'Reserve Bank - Integrated Ombudsman Scheme, 2026',
    ref: 'RB-IOS, 2026 (in force 1 July 2026)',
    date: '2026-01-16',
    appliesTo: 'Complaints filed from 1 July 2026 against a bank that has not resolved your complaint',
    url: 'https://rbidocs.rbi.org.in/rdocs/content/pdfs/SCHEME16012026_A.pdf',
    confidence: 'confirmed',
    quotes: [
      {
        text: 'the Complainant has not received any reply within 30 days or within the time specified by the Reserve Bank, National Payments Corporation of India, or under Card Network guidelines, if any, whichever is higher after the Regulated Entity received the complaint; or the Complainant is not satisfied with the reply / resolution provided by the Regulated Entity',
        cite: 'clause 10(1)(f)',
      },
      {
        text: 'the complaint is made to the RBI Ombudsman within 90 days from the date on which the timeline specified in sub-clause (1)(f) expires or the date of the last communication from the concerned Regulated Entity, whichever is later',
        cite: 'clause 10(1)(g)',
      },
    ],
    summary:
      'Free escalation. You cannot go to the Ombudsman before the bank has had its full window (30 days, or the RBI/NPCI timeline if that is longer) unless it has already replied and you are unhappy. Once that window expires you have 90 days to file, at cms.rbi.org.in.',
  },
  nch: {
    id: 'nch',
    issuer: 'Department of Consumer Affairs',
    title: 'National Consumer Helpline',
    ref: 'consumerhelpline.gov.in, toll free 1915',
    date: '2026-12-24',
    appliesTo: 'A merchant that took money and did not deliver',
    url: 'https://consumerhelpline.gov.in/public/',
    confidence: 'confirmed',
    quotes: [
      {
        text: 'Toll Free 1915 (8AM to 8PM) ... WhatsApp +918800001915',
        cite: 'NCH contact page',
      },
    ],
    summary:
      'A free pre-litigation route against the seller itself, which is separate from the bank dispute. Useful when the merchant is a real business that has simply stopped responding.',
  },
}

export function rule(id) {
  const r = RULES[id]
  if (!r) throw new Error('unknown rule ' + id)
  return r
}

export const DISCLAIMER =
  'This is a guide, not legal advice. Your bank\u2019s own dispute process and its board-approved customer liability policy govern your case, and only a bank, the Ombudsman or a court can decide it.'
