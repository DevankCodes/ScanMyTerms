# Scan My Terms — Web

The official web version of the Scan My Terms mobile app. Same product,
same analysis: upload any PDF or paste a URL, and the app tells you **what
could hurt you, what benefits you, and what to read before you sign.**

It is a port, not a rewrite. The AI prompts, two-stage pipeline, document-type
scoring rubrics, trust-score logic, risk taxonomy, summaries, pros/cons, clause
extraction, branding and colors are carried over verbatim from the Flutter app,
so the web output matches mobile.

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion ·
shadcn-style UI primitives · Gemini 2.5 Flash (server-side) ·
cheerio (URL extraction) · @react-pdf/renderer (PDF export).

## How it maps to the mobile app

| Mobile (Flutter)                         | Web (this repo)                         |
|------------------------------------------|-----------------------------------------|
| `ai_prompts.dart`                        | `src/lib/prompts.ts`                    |
| `document_types.dart` (scoring rubrics)  | `src/lib/document-types.ts`             |
| `ai_analysis_service.dart` (2-stage)     | `src/lib/analyze.ts` + `src/lib/gemini.ts` |
| `document_ingestion_service.dart`        | `src/lib/ingestion.ts`                  |
| `scan_report.dart` (schema v2)           | `src/lib/types.ts`                      |
| `pdf_export_service.dart`                | `src/lib/pdf.tsx`                       |
| Hive local history                       | `src/lib/history.ts` (localStorage)     |
| Result screen + widgets                  | `src/components/result/*`               |
| `AppTheme` colors                        | `tailwind.config.ts`                    |

## Project structure
```
src/
├── app/
│   ├── page.tsx                 # Home: URL + drag-drop PDF
│   ├── dashboard/page.tsx       # Stats + searchable history
│   ├── result/[id]/page.tsx     # Full analysis report
│   ├── api/analyze/route.ts     # URL or PDF → analysis (server-side AI)
│   ├── api/export/route.ts      # report → PDF download
│   ├── layout.tsx · globals.css
├── components/
│   ├── analyze-panel.tsx · recent-strip.tsx · site-header.tsx
│   ├── result/  (trust-hero, must-read, risk-rail, category-breakdown,
│   │            tinted-list, summary-drawer, report-view)
│   ├── dashboard/dashboard-client.tsx
│   └── ui/  (button, card, badge)
└── lib/
    ├── prompts.ts · document-types.ts · types.ts        # ported logic
    ├── gemini.ts · analyze.ts · ingestion.ts · pdf.tsx  # server-only
    └── history.ts · utils.ts
```

## Features
- **URL analysis** — fetches the page, extracts legal text, and if the page is
  thin (a homepage) discovers and pulls its Terms/Privacy/Cookie links — the
  same discovery logic as the mobile ingestion service.
- **PDF analysis** — drag & drop or browse; the PDF is sent to Gemini natively
  (it reads layout, tables, scanned pages), exactly as on mobile.
- **Trust score**, **risk detection / hidden risks**, **key clauses
  ("Read these yourself")**, **pros & cons**, **executive summary** (30s / 2min /
  full), **regret check**.
- **Dashboard** — documents analyzed, average trust score, high-risk count,
  recent analyses, search.
- **Reports** — PDF export (server-rendered), JSON export, shareable links.

## Setup
```bash
npm install
cp .env.example .env.local      # add your key
npm run dev                     # http://localhost:3000
```

### Environment
```
AI_API_KEY=<your Google AI Studio key>
```
Get the key from Google AI Studio (aistudio.google.com). It is read only on the
server (`process.env.AI_API_KEY`) and **never** sent to the browser — all AI
calls go through `/api/analyze`. There is no `NEXT_PUBLIC_` AI variable by design.

## Deploy to Vercel
1. Push this folder to a Git repo.
2. In Vercel: **New Project → import the repo** (framework auto-detects Next.js).
3. **Settings → Environment Variables**: add `AI_API_KEY` for Production
   (and Preview/Development if you want).
4. **Deploy.** The `/api/analyze` route runs on the Node.js runtime
   (`maxDuration = 120`) so large documents finish within the function limit.
   On Vercel Hobby, max duration is capped lower — upgrade if you analyze very
   large PDFs.

No other configuration is needed; `next build` is the build command and
`.next` the output (both Vercel defaults).

## Privacy
History is stored only in the browser (localStorage), mirroring the mobile
app's on-device Hive store. Documents are sent to the AI provider for analysis
and are not persisted server-side.

## Legal
Scan My Terms provides AI-generated summaries for informational purposes only
and does not constitute legal advice.
