
# FileSure Company Search

A responsive company directory built for the FileSure take-home exercise. It searches the supplied 600-row CSV by registered company name, previous name and company number, and supports state and status filters.

## Run locally

```bash
npm install
npm run dev
```

## Build for production

```bash
npm run build
npm run preview
```

## Deploy on Vercel

1. Push this folder to a public GitHub repository.
2. Import the repository into Vercel.
3. Use the Vite framework preset.
4. Build command: `npm run build`
5. Output directory: `dist`.

## Search approach

Fuse.js performs fuzzy matching across registered company name, previous name and company number, with weighted relevance.

- Registered company name: 0.52
- Previous company name: 0.30
- Company number: 0.18

State and status filters are applied after fuzzy matching. The directory supports typo-tolerant searches, empty queries and no-result guidance.

## Design and UX decisions

- Search is the primary action.
- Results display CIN, state, incorporation date, status, capital and former name.
- Filters are close to the search field and can be reset.
- The layout supports narrow mobile screens.

## Validation checklist

Test exact names, misspellings, previous names, CIN searches, similar company names, state and status filters, empty results and mobile responsiveness.

## Submission notes

Include the public GitHub repository, live deployment, complete AI conversation share link and requested walkthrough video. Do not claim tests or deployment that have not been completed.
