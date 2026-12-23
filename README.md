# FileSure Company Search

A responsive company directory built for the FileSure take-home exercise. It searches the supplied 600-row CSV by registered company name, previous name and company number, and supports state and status filters.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build for production

```bash
npm run build
npm run preview
```

## Deploy on Vercel

1. Push this folder to a public GitHub repository.
2. In Vercel, import the repository.
3. Keep the framework preset as **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Deploy. The CSV in `public/` is copied into the production build automatically.

## Search approach

Fuse.js performs client-side fuzzy matching across three fields with weighted relevance:

- Registered company name: 0.52
- Previous company name: 0.30
- Company number: 0.18

The threshold is 0.38 and `ignoreLocation` is enabled, so a typo or a matching fragment later in a string can still be found. State and status filters are applied after fuzzy matching. With no query, the directory shows the full dataset. One-character queries ask the user to keep typing; empty results offer practical next steps.

For multi-word searches, every query term must match (with typo tolerance) across the searchable fields. This avoids returning companies that match only one word in the query.

## Design and UX decisions

- Search is the primary action, with example queries to make the first interaction obvious.
- Results expose the distinguishing facts together: CIN, state, incorporation date, status, capital and former name.
- Filters remain close to the search field and can be reset.
- Table overflow is intentional on narrow screens to preserve readable company details; the page itself remains responsive.
- Long queries have an explicit state, and the input is capped at 300 characters.

## Validation checklist

Before submitting, test:

- Exact company name and a misspelling of it.
- A value from `old_name`.
- Exact and partial company numbers.
- Two companies with similar names; compare CIN/state/date.
- State and status filters individually and together.
- No-match query, one-character query, empty query and a long query.
- Desktop and a narrow mobile viewport.

## Important submission notes

This repository contains the application and supplied CSV. The live deployment and public GitHub push must be completed from your own accounts. Include the share link to the complete AI conversation and record the requested walkthrough video (screen, face and voice). Do not claim a deployment or tests that you have not personally completed.
