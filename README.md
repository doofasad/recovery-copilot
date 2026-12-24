# Recovery Copilot

A fraud-recovery navigator for India. It takes a plain-language description of a UPI or card fraud, works out which
dispute route fits the case, shows the ordered steps with the date each right expires, and generates the complaint text
and the evidence checklist that route needs.

**Live:** https://doofasad.github.io/recovery-copilot/

## What is real here

The rules. Every deadline traces to a Reserve Bank of India direction, an NPCI circular, the cybercrime portal or the
Ombudsman scheme, with the circular number, a quotation and a link on the in-app **Sources** page. The rules were read
on 24 December 2026. Where a number could not be confirmed against the primary document, the app marks it as uncertain
rather than presenting it as settled.

## What is not real

The three cases on first load are sample data with a fictional bank. Nothing is filed anywhere: the complaint text is
generated for you to copy and send. No bank, NPCI, NCRP or RBI system is connected. Cases are stored in this browser's
localStorage only, so they do not leave the device.

## The engine

- `src/engine/classify.js` - decision tree over the answers, six case types, with the reasons it fired.
- `src/engine/rules.js` - the rules as data: circular number, date, applicability, quotations, link, confidence.
- `src/engine/plan.js` - turns facts into ordered steps, deadlines, liability position, evidence list and letters.
- `src/engine/dates.js` - calendar and working-day arithmetic, using the home branch working week.

Two liability frameworks are live at the same time. A transaction up to 31 December 2026 is decided by the directions
in force now (three working days from the bank's alert, 90 days to resolve). A transaction from 1 January 2027 is decided
by the Third Amendment Directions, 2026 (five calendar days from the transaction, 45 days to resolve). The regime is
chosen from the transaction date, not from when the complaint is made.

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
