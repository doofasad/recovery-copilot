# Recovery Copilot

A fraud-recovery navigator for India. A frightened person answers six questions by tapping, and the app tells them the
one thing to do now, the last date for it, how many days are left, and the letter to send. The full route, the deadlines
and the rules sit behind one tap, for whoever wants them.

**Live:** https://doofasad.github.io/recovery-copilot/

## The front door

The person is on a phone, probably the same night, possibly with poor English. So the intake is taps, not typing:

1. What happened? Six cards, in the words people use ("Money went out that I did not send", "I paid and got nothing").
2. How did the money leave? UPI, card, net banking, ATM, wallet, or not sure.
3. How much? A big number pad. This is the only thing typed.
4. When? Today, yesterday, a few days ago, last week, or pick the date.
5. Did the bank message you about it? Yes or no, and if yes, when.
6. Have you told the bank yet? Yes or no, and if yes, when.

Voice is offered on the first question and on the letter, wherever words help: the browser's own speech recognition
proposes the matching option and the person confirms it with one tap. No API key, no service. Where the browser has no
speech recognition the button is not rendered at all.

The result screen leads with one action in large type, the deadline and the days left. "What happens next" opens the
full route, the evidence list and the rules. The letter is a clearly labelled step after the next action.

## What is real here

The rules. Every deadline traces to a Reserve Bank of India direction, an NPCI circular, the cybercrime portal or the
Ombudsman scheme, with the circular number, a quotation and a link on the in-app **Sources** page. The rules were read
on 24 December 2026. Where a number could not be confirmed against the primary document, the app marks it as uncertain
rather than presenting it as settled.

## What is not real

The example cases are sample data with a fictional bank, and they load only if you ask for them. Nothing is filed
anywhere: the complaint text is generated for you to copy and send. No bank, NPCI, NCRP or RBI system is connected.
Cases are stored in this browser's localStorage only, so they do not leave the device.

## The engine

- `src/engine/classify.js` - decision tree over the answers, six case types, plus reading a spoken sentence back to the
  closest option.
- `src/engine/rules.js` - the rules as data: circular number, date, applicability, quotations, link, confidence.
- `src/engine/plan.js` - turns facts into ordered steps, deadlines, liability position, evidence list and letters.
- `src/engine/nextAction.js` - picks the one action the result screen leads with, in plain words.
- `src/engine/dates.js` - calendar and working-day arithmetic, using the home branch working week.

Two liability frameworks are live at the same time. A transaction up to 31 December 2026 is decided by the directions
in force now (three working days from the bank's alert, 90 days to resolve). A transaction from 1 January 2027 is decided
by the Third Amendment Directions, 2026 (five calendar days from the transaction, 45 days to resolve). The regime is
chosen from the transaction date, not from when the complaint is made.

## Language

English is the default. Tamil and Hindi are first class: every question, option card, result, next action and folded rule
reads in the chosen language, and the choice is remembered on the device. The complaint letter itself stays in English,
because that is what the bank processes, with a plain explanation of what it says beside it in the reader's language.

## The three things that get money back

- **1930 and cybercrime.gov.in**, on the result screen under the next action, on every case. Both were read from
  cybercrime.gov.in on 25 December 2026; its Contact Us page states the helpline number 1930 in as many words.
- **The letter into the person's mail app**, addressed to their own bank's grievance address. Eight banks were verified on
  their own websites that day (`src/engine/banks.js`); a bank that could not be verified is not in the list, and the app
  says so rather than guessing an address.
- **A calendar file** with the next deadline and the last day of the escalation window, with a reminder two days before.
  Lines are folded to the octet limit, so Tamil titles are not cut mid-word.

## The screens

- `Intake` - the six-question tap wizard, one question per screen.
- `Result` - one next action, its deadline, and two taps: "What happens next" and the letter.
- `WhatNext` - the full route, the evidence checklist, the rules used, and the way to change the answers.
- `Letter` - the bank letter, the portal summary and the Ombudsman letter, with the blanks listed and a way to fill them.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # static build into dist/
```

## Deploy

Push to `main`. `.github/workflows/deploy.yml` builds the app and publishes `dist/` to GitHub Pages. The Vite `base` is
set to `/recovery-copilot/` because Pages serves this as a project site; change it in `vite.config.js` if the repository
is renamed.

## Limits

This is a guide, not legal advice. The bank's own dispute process and its board-approved customer liability policy govern
a case, and only the bank, the Ombudsman or a court can decide it.
