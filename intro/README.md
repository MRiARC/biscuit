# Biscuit — Product Introduction

A standalone Next.js App Router site for Biscuit, the open-source decision intelligence and
knowledge recovery project. The home page is built around a real gate run: the decision record
under review, the four authorization invariants, the check log and the ruling.

## Requirements

- Node.js 20.9 or later
- npm (or pnpm)

## Run locally

Run the app from its own directory. This matters because Biscuit's repository root is a Python
project.

~~~bash
cd intro
npm install
rm -rf .next
npm run dev
~~~

Open http://localhost:3000.

The default development command uses **Webpack** as a workaround for the reported Turbopack
/_not-found/page runtime error. The production build remains on Next.js 16's default Turbopack
builder.

### Trying Turbopack explicitly

~~~bash
npm run dev:turbo
~~~

The app pins turbopack.root to the intro/ directory and includes an explicit app/not-found.tsx
fallback. If Turbopack still reports a missing /_not-found/page module:

1. Stop the dev server completely (Ctrl + C).
2. Make sure your terminal is inside the intro/ directory.
3. Remove the generated cache: rm -rf .next.
4. Retry with npm run dev:turbo.

A similar stale App Router manifest issue has been reported upstream; restarting the dev server
after clearing .next is a useful diagnostic. Do not create a second app/ folder at the repository
root.

## Other commands

~~~bash
npm run typecheck
npm run build
npm start
~~~

## Routes

| Route | What it is |
| --- | --- |
| `/` | The gate page: the record, the four invariants, the check log, the ruling. |
| `/intro` | The original product introduction, kept as it was. |
| `/_not-found` | The 404, in the same visual system as the gate page. |

`/` and `/intro` are separate designs with separate stylesheets. Every link between them is a
plain anchor rather than a client-side navigation, so the two never share a document and one
page's CSS cannot leak into the other.

## The record the page renders

The page does not contain a record; it reads one. Set `BISCUIT_GATE_API_URL` to a URL that
returns JSON in the shape documented in `lib/gate/types.ts`:

~~~bash
BISCUIT_GATE_API_URL=http://localhost:8000/api/gate/latest npm run dev
~~~

- No variable set: the page renders the illustrative record in `lib/gate/sample.ts` and labels it
  as a sample in three places (a strip under the top bar, the record label, the footer). The
  sample is sample data and is never mixed with anything a live endpoint returns.
- Endpoint answers `204`, `null`, or a document with no record: the empty state.
- Endpoint fails, times out (5s), or returns a document the page cannot read: the error state,
  with the reason on the page. The rest of the site stays up.

`lib/gate/parse.ts` is the only place a payload is read. It validates the document, drops fields
the page does not know, and orders the four invariant checks canonically; a missing check is
rendered as unmet rather than shortening the band.

## Design system

The page is deliberately narrow in its means, and the CSS is written to keep it that way:

- **One weight.** Inter at 450 everywhere; no bold, no thin.
- **Mono only for machine-written text.** IBM Plex Mono appears on labels, the check log, file
  paths and the source line, and nowhere a person's sentence is set.
- **Hairlines, not boxes.** Structure comes from 1px rules and a single inverted cell, not from
  cards, shadows or rounded corners.
- **One accent.** `#b06a22`, used for the six-pixel markers and the pass squares only.
- **No gradients, no glow, no blur.**
- Sizes are expressed in container units against a `container-type: inline-size` page, so the
  layout holds from 320 to 1440 without a second stylesheet.

Both faces are served from `app/fonts/` through `next/font/local`, so the build never reaches for
a network font.

## Motion

The band resolves one cell at a time into three holding and one unverified, then the check log
fills, then the ruling arrives. Timings live in `components/gate-section.tsx`.

The motion is additive, never required:

- The server renders the finished run. Every cell, log line and sentence is in the HTML.
- The run exists only once the client component sets `.is-running` after mount, so with
  JavaScript off, a failed script or `prefers-reduced-motion: reduce`, the page shows the settled
  state.
- A band already on screen runs immediately; a band below the fold waits until it is in view.
- "Run it again" appears only when the component is hydrated, so it is never a dead button.

## Project notes

- This app is intentionally isolated from the Python package at the repository root.
- It is a static, responsive product-introduction site; it reads one JSON document and does not
  talk to the Biscuit store.
- Product copy describes the intended architecture and does not imply every workstream is
  production-ready.
- Styling is custom CSS; no component library or icon package is required.
