# FileSure — Company Story

A responsive, static React + TypeScript application that transforms the supplied fictional company filings into a concise business story, financial trends, a chronological corporate timeline, quality findings, and auditable source evidence.

## Start locally (Windows / macOS / Linux)

Extract the archive to its own directory. **The archive root directly contains package.json**. Open that directory in VS Code or PowerShell.

Install Node.js 22.12+ (a currently supported LTS is recommended), then run:

```powershell
npm ci
npm run dev
```

Open the localhost URL printed by Vite (typically http://localhost:5173). If Windows PowerShell blocks npm.ps1, use Command Prompt or `npm.cmd ci` and `npm.cmd run dev`.

The bundled dataset is loaded automatically. Upload another compatible single-company JSON file using **Upload JSON**. **Reset** restores the bundled dataset and clears all filters. Uploads are processed entirely in the browser; no file is transmitted to a server.

## Build and verify

```powershell
npm test
npm run typecheck
npm run build
npm run preview
```

The ZIP also contains a verified production build in `dist/`. Serve it using Vite preview or a static web host; do not double-click index.html (module workers and data fetching require HTTP). Node modules are intentionally excluded; the exact dependency lockfile is included.

### Inspect or benchmark data without UI

```powershell
npm run inspect
npm run inspect -- "path/to/another-company.json"
npm run benchmark
```

The inspection command writes `reports/processed-results.json` with the raw source, original array indices, decisions, formulas, inputs and warning IDs. The report is overwritten on each inspection. The source file is never overwritten.

The optional `scripts/browser-smoke.py` uses Python Playwright (not a runtime dependency). Install it separately, install Chromium using `python -m playwright install chromium`, start `npm run preview -- --port 4173`, then run `python scripts/browser-smoke.py http://localhost:4173`. The included `reports/browser-smoke.txt` records 15 successful production-preview checks, including a 10,000-record upload and 390/320px viewports. All 86 Vitest tests passed (78 original + 8 presentation tests). A fresh ZIP extraction also passed dependency installation, the test suite, production build, and a development-server browser check (reports/clean-extraction.txt).

## Deployment (not performed)

The project is ready for GitHub and Vercel. Create a Git repository from the directory containing package.json; do not commit node_modules. The existing .gitignore excludes node_modules and dist because Vercel rebuilds from source. The ZIP includes dist separately as requested.

Import the repository into Vercel when ready. Choose Vite, the project root, Node.js 22.x or newer supported LTS, install command `npm ci`, build command `npm run build`, and output directory `dist`. These build settings are also supplied in vercel.json. No environment variables, backend, database, API keys or special routes are required. No public deployment has been performed.

## How to use the application

- **Overview:** latest selected accounts, reported growth and margin, deterministic one-minute story, company facts and source links.
- **Financials:** two interactive charts; hover/tap for a tooltip and select a point or year for calculations. Currency display switches between lakhs, crores and INR. Missing years remain visible gaps; suspected values are marked. Tables give an accessible equivalent.
- **Timeline:** filing-date events grouped by calendar year, with event filters and sort order. Reporting FY remains separate. Duplicate/superseded filings are not repeated as events but all originals remain accessible.
- **Data quality:** confirmed findings, suspected anomalies and informational notices. Inspect the reason, handling, threshold, related years and original filing references.
- **Source filings:** search original IDs, types, dates, FY and status; paginate; inspect every raw record, including invalid, duplicate and superseded records.
- **Evidence dialog:** follow links from calculated metrics or a warning to the original records. Every account selection and formula is traceable. Escape closes the dialog, and Back returns to earlier evidence.
- **JSON upload/reset:** file limit 10 MiB, background processing in a Web Worker, clear loading and error states. Malformed files preserve the last good result. Valid empty datasets display an empty state, not invented figures.

## Architecture

```text
public/data/filings.json    # untouched, fictional source
src/
  types/                   # structured data + evidence view models
  engine/
    validate.ts            # Zod runtime validation
    normalize.ts           # strict dates, FYs, unit scaling
    resolveAccounts.ts     # duplicates, revisions, conflicts
    calculateMetrics.ts    # financial calculations and missing years
    detectAnomalies.ts     # configurable warning heuristics
    processDataset.ts      # orchestrates original analysis pipeline
    buildStory.ts          # deterministic narrative and company facts
    buildTimeline.ts       # calendar-year events
  hooks/
    useCompanyData.ts     # load, reset, upload, worker lifecycle
    data.worker.ts        # parse/validate/process off the main thread
  components/             # overview, charts, timeline, findings, evidence
  utils/                  # formatting only
  tests/                  # original engine + new presentation tests
  App.tsx / styles.css
scripts/                  # inspection, benchmark, optional browser checks
reports/                  # executed test/build/inspection/browser logs
dist/                     # production build
DATA_DECISIONS.md
package.json / package-lock.json / vite.config.ts / vercel.json
```

The seven original engine modules (including public index), both original type modules, existing tests and bundled dataset are byte-for-byte identical to Stage 1. The new story/timeline functions consume that verified engine rather than reimplementing financial logic in React. Display formatting can round for readability, while exact INR operands and unrounded ratios are retained in evidence.

Source URL: https://careers.filesure.in/public/data/filings.json
SHA-256: `ba2e47f2f4185975d3f34483f1397baf8e0a6db06c57d84d1baddd862dadff1c` (3,164 bytes).

## Data assumptions and limitations

The compatible schema is a single company with a filings array. It does not cover every real MCA form or external source. Supported dates, monetary units, revision markers, missing-value rules, loan uncertainty and detection thresholds are documented in DATA_DECISIONS.md. All financial figures are reported, not independently verified tax results; no assumptions about actual compliance or current outstanding debt are made.

The user can inspect arbitrary reasonably sized compatible JSON, including unknown forms. Charts show a maximum of 12 financial years at once; lists paginate to keep the UI usable. Browser memory and CPU still limit extremely large, complex files. Files over 10 MiB are declined with clear feedback rather than freezing the browser. The engine uses JavaScript numbers (not arbitrary-precision accounting arithmetic) with the original safe-magnitude rules. Bad data is not silently repaired.

The interface uses responsive CSS, semantic tables, keyboard-accessible controls and a native dialog. It has been checked in Chromium at desktop and narrow mobile sizes, not every browser or assistive-technology combination. Dependency/compiler warnings about Zod third-party PURE comment annotations do not affect the successful production build.
