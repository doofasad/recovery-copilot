# Recovery Copilot

**Which route gets the money back, what evidence it needs, and how long the right stays open.**

A hackathon proposal. Live demo: https://doofasad.github.io/recovery-copilot/

---

## 1. The problem, in numbers

UPI carried **24.7 billion transactions worth ₹31.13 lakh crore in November 2026 alone** (NPCI, UPI product
statistics). On top of that, banks reported **13,516 card and internet fraud cases involving ₹520 crore in FY2024-25**,
the single largest category of bank fraud by number, at 56.5% of all cases (RBI Annual Report 2024-25, counting frauds
of ₹1 lakh and above).

Each of those people has a legal right to recover. The rights are not secret: the RBI caps customer liability for
unauthorised transactions, NPCI makes chargebacks possible, the home ministry runs a fraud-reporting helpline, and the
Ombudsman hears complaints when a bank fails. What a victim cannot do, at 11pm with ₹18,500 gone, is work out **which
of those routes applies to their case, what that route requires them to prove, and when it closes.**

That gap is where recoveries are lost. Not in the law, in the routing.

## 2. The solution

Recovery Copilot takes a plain-language description of what happened, plus the bank SMS if the person has it, and:

1. **Classifies the case** into one of six types: unauthorised transaction, fraud by deception, goods not delivered,
   duplicate charge, wrong beneficiary, or a failed transaction that debited. It shows the answers the classification
   rests on, and flags the case when the description points somewhere else than the answer given.
2. **Picks the route** and orders the steps: bank complaint, NPCI chargeback, cybercrime report, Ombudsman escalation.
   Each step names who acts, not just what to do.
3. **States the liability position** - zero, capped, or the bank's own policy - and says which rule produces it.
4. **Generates the complaint text** for the bank, the cybercrime portal and the Ombudsman, with the case facts already
   in it, and an evidence checklist specific to that route.
5. **Runs the clock.** Days since the transaction, days since the complaint, the date of every deadline, and what
   happens when each one passes.
6. **Keeps a case list**, so a person with two disputes sees both clocks on one screen.

The rules are the engine, not the copy. Ten documents are encoded as data: the RBI liability directions (both the
framework in force today and the one that replaces it on 1 January 2027), the failed-transaction turnaround times, four
NPCI chargeback circulars, the cybercrime portal, the Ombudsman scheme, and the consumer helpline. Each is on the
in-app Sources page with its circular number, a quotation and a link.

## 3. What exists today, and why it fails people

| Where people go now | What it gives them | Why it fails |
| --- | --- | --- |
| Bank app dispute form | One route: raise a dispute | Never states the liability rule or the deadline, and often will not say which route it raised |
| cybercrime.gov.in / 1930 | A police complaint and a chance to freeze funds | Does not compute what the bank owes, or by when |
| RBI Ombudsman portal | Free escalation | Requires you to have complained first, and to know the 30/45/90-day chain that gates admissibility |
| National Consumer Helpline | A route against the seller | Goods and services only; does nothing for an unauthorised debit |
| A lawyer | Advice | Costs more than most of these losses |

Each is a single door. None of them tells a person which door is theirs, what to bring, or how long it stays unlocked.
And the rules moved twice in 2026 - a new Ombudsman scheme in July, and a new liability framework from 1 January 2027 -
so even the advice people find online is now out of date.

## 4. The demo

Open the live URL, and the first case is a ₹18,500 UPI debit the account holder did not make, reported to the bank the
next morning.

- **Route:** six ordered steps, from the bank complaint (done, dated) to the Ombudsman (due 14 June 2027), each with
  the rule it comes from.
- **Liability:** zero, because it was reported inside three working days of the alert, with the paragraph that says so.
- **Clock:** 9 days since the transaction, 8 since the complaint, next deadline in 6 days, and a bar for every
  deadline that turns amber then red as it approaches.
- **Complaint text:** a letter to the grievance officer with the transaction reference, the amount, the rule and the
  relief sought, copyable in one tap. The four facts the app does not have stay visible as square brackets.
- **Evidence:** the five items this route needs, checkable, with the count of what is ready.

The second case is a ₹4,299 payment to a seller who never shipped, 41 days old: the app shows it as a chargeback with
4 days left on a 45-day window, which is the argument for the product in one screen.

## 5. Real versus simulated

**Real:** every rule, quotation and link; the deadline arithmetic, including working days counted on the home branch's
week; the classification tree; the liability position; the generated letters; the evidence lists; the clock.

**Simulated or absent:** the three sample cases, with a fictional bank; there is no bank, NPCI, NCRP or RBI integration,
and nothing is filed by the app - the text is generated for the person to send. No machine learning and no API keys: the
classification is a decision tree and the letters are templates. Cases live in the browser's local storage, so there is
no account, no server and no data leaving the device. One number, the NPCI 45-day chargeback window, is marked uncertain
in the app because it could not be confirmed against NPCI's own circular from the build environment.

## 6. What six weeks would add

- **Week 1-2: finish the rule base.** Verify the NPCI chargeback turnaround times against the circulars themselves, add
  card-network windows (Visa, Mastercard, RuPay) per network, and add each bank's grievance contact and dispute link.
- **Week 3: language and paper.** Hindi and four regional languages, and a one-tap PDF evidence pack with the letter,
  the statement line and the checklist in the order a bank reads them.
- **Week 4: the clock as a product.** Deadline reminders by WhatsApp and email, because a deadline nobody remembers is
  the same as no deadline. This is the part people would pay for.
- **Week 5: assisted filing.** Deep links into the bank's own dispute form, a drafted NCRP submission, and a CMS
  prefill. Draft and hand over; never auto-submit.
- **Week 6: evidence of outcomes.** Follow a cohort of cases to resolution and publish which routes actually pay, and
  how fast, by bank and by case type. Nobody publishes that today, and it is the dataset that would make the routing
  engine better than any rule table.

The first real test is already scheduled: on 1 January 2027 the liability framework changes. The engine already carries
both regimes and switches on the transaction date. That is the argument for keeping the rules as data rather than as
copy.

---

*Recovery Copilot is a guide, not legal advice. The bank's own dispute process and its board-approved customer liability
policy govern a case, and only the bank, the Ombudsman or a court can decide it.*
