# BriefReady

From a vague client request to a brief you can prove.

**Live app:** https://briefready-sigma-one.vercel.app

Built solo by Aakriti Karan for the HackTheFuture Hackathon, Round 2.

## How to use

1. Paste a client request, or click **Use sample request**.
2. Click **Create brief**.
3. Review and edit the items, checklist and questions.
4. Copy the brief or a ready-to-send client message.

## Features

- Separates Confirmed, Unclear and Missing points
- Proof gate: a Confirmed point needs a quote found in the request, with matching numbers and dates; failures are shown as Rejected
- Moves hedged wording such as "maybe" or "next month" to Unclear
- Shows the original request with confirmed quotes highlighted
- "Ready to quote?" indicator
- Editable items, deliverables checklist and client questions
- Copy the full brief or a client message
- Backup models, plus basic rules if the AI does not respond
- Work saved in the browser, with a button to clear it

## Technology

- Next.js 15, React 19, TypeScript, Tailwind CSS 4
- Google Gemini API with JSON output, called from a server route
- Hosted on Vercel
- No database or accounts

## Privacy and security

- The API key stays on the server.
- Pasted text is sent to Google Gemini, which may use free-tier input to improve its products. Do not paste confidential or personal data.
- The app has no database. Work is stored in your browser.
- Requests are limited in length, with a basic per-server rate limit.

## Run locally

Requires Node.js 20 or newer.

1. `npm install`
2. Copy `.env.example` to `.env.local` and add your Gemini API key
3. `npm run dev` and open http://localhost:3000

## Changes from the Round 1 plan

- Reply-to-update and the before/after conflict view moved to Round 3. The app currently asks the model to flag contradictions within the pasted text.
- Added the "Ready to quote?" indicator, client message and backup models.

## Planned for Round 3

1. Paste a client reply to update the brief, with before/after changes and conflict flags.
2. Saved briefs per client, with version history.
3. Structured deliverables and questions that can be reordered and priced.

## Limitations

- AI output can be wrong, so review every item.
- The free AI service can be busy or slow.
- The proof gate checks quotes and numbers, not meaning.

## AI use

Perplexity was used for Round 1 research. Claude helped draft the plan and write the code. Google Gemini analyses requests inside the app.
