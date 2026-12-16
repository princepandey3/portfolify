# Portfolify — AI Resume to Portfolio Generator

**Live Website:** [https://portfolify-iota-three.vercel.app/](https://portfolify-iota-three.vercel.app/)  
**Live Backend API:** [https://portfolify-ppzm.onrender.com/](https://portfolify-ppzm.onrender.com/) *(Health check: [`/api/health`](https://portfolify-ppzm.onrender.com/api/health))*

A full-stack web application that converts an uploaded PDF resume into a responsive, shareable personal portfolio without manual form filling. Designed around the warm, literary **Portfolify Diary Design System**, every screen turns career history into a personal chronicle while strictly grounding every section in facts extracted from the resume.

Built with **React 19 + TypeScript + Tailwind CSS** (`frontend/`) and **Node.js + Express + TypeScript** (`backend/`).

---

## Architecture & End-to-End Flow

```mermaid
flowchart LR
  U["User Browser\n(LandingPage /)"] -->|"POST /api/resumes/upload\n(multipart PDF, <=10MB)"| API["Express API\n(app.ts -> resumes.ts)"]
  U -->|"POST /api/resumes/sample"| API
  API -->|"%PDF- check + pdfjs-dist"| PDF["PDF Extractor\n(pdfExtractor.ts)"]
  PDF -->|"lines, bold flags,\nannotation linkDetails"| DET["Deterministic Parser\n(resumeParser.ts)"]
  DET -->|"baseline PortfolioData"| LLM{"GEMINI_API_KEY\nconfigured?"}
  LLM -->|"Yes (with fallback chain)"| GEM["Gemini JSON Extractor\n(llmExtractor.ts)"]
  LLM -->|"No / API fallback"| MERGE["Sanitized PortfolioData\n(urlValidator.ts)"]
  GEM --> MERGE
  MERGE --> STORE["PortfolioStore (in-memory)\n+ handle slug"]
  STORE -->|"201 Created / 200 OK"| UI["Connected React Screens\n/processing -> /preview -> /portfolio/:handle"]
```

### Connected Frontend Screens
1. **`/` (`LandingPage.tsx`)**: Scenic night-sky hero (`NightSkyStars`), Resume-to-Journal illustration, drag-and-drop / file-picker PDF upload (`Choose PDF File`, max 10 MB), synthetic **Try Sample (Alex Sharma)** flow, downloadable sample PDF (`/samples/Alex_Sharma_Resume.pdf`), and Diary Chapters overview.
2. **`/processing` (`ProcessingPage.tsx`)**: Real-time 5-stage progress feedback anchored to actual backend extraction state (`uploadStatus`), surfacing clear error recovery messages for invalid/corrupted/oversized PDFs.
3. **`/preview` (`PreviewPage.tsx`)**: Interactive bound-journal preview card with live `Desktop` / `Mobile` viewport switching, dynamic section summary badges, and privacy/extraction notes.
4. **`/portfolio` & `/portfolio/:handle` (`PortfolioPage.tsx`)**: Complete responsive vCard Diary Portfolio with a sticky desktop **Diary Index** sidebar (`Cover`, `Foreword`, `Chronicle`, `Works`, `Write Me`), mobile top drawer, tag-filterable **Selected Works**, Live Demo notes modal, correspondence form, and `/portfolio/:handle` lookup recovery banner.

---

## Screenshots

### Application Flow — Landing & PDF Processing

| Landing Page & PDF Upload Dropzone | 5-Stage Resume Extraction Progress |
| :---: | :---: |
| ![Landing Page](docs/screenshots/01-landing-page.jpg) | ![Processing Page](docs/screenshots/02-processing-page.jpg) |

### Generated Portfolio — vCard Diary Output

**Cover Hero & Diary Index Sidebar**
![Generated Portfolio Cover](docs/screenshots/03-portfolio-cover.jpg)

**Chapter I · Foreword & Notebook Summary**
![Generated Portfolio Foreword](docs/screenshots/04-portfolio-foreword.png)

**Chapter II · Chronicle (Experience, Education & Credentials with Verified Links)**
![Generated Portfolio Chronicle](docs/screenshots/05-portfolio-chronicle.png)

**Chapter II · Tools on My Desk (Categorized Technical Skills)**
![Generated Portfolio Technical Skills](docs/screenshots/06-portfolio-tools-skills.png)

**Chapter III · Selected Works (Filterable Project Cards, Live Demo & APK/GitHub Links)**
![Generated Portfolio Selected Works](docs/screenshots/07-portfolio-selected-works.png)

**Chapter IV · Write Me (Verified Contact Channels & Correspondence Form)**
![Generated Portfolio Contact](docs/screenshots/08-portfolio-contact-footer.png)

---

## Implementation Approach

### 1. Coordinate-Aware PDF Parsing & Hyperlink Mapping (`backend/src/services/pdfExtractor.ts`)
Standard flat-text PDF extractors lose column boundaries, merge unrelated metadata, and drop clickable hyperlinks embedded in PDF annotations (`mailto:`, GitHub, certificates, project demos).
- **Binary Validation**: `isPdfBuffer()` verifies the `%PDF-` ASCII magic signature before invoking `pdfjs-dist` (`pdfjs-dist/legacy/build/pdf.mjs` with `useWorkerFetch: false`), preventing spoofed `.pdf` extensions from reaching the parser.
- **Spatial Line Reconstruction**: Text runs from `page.getTextContent()` are grouped into rows within a `±3px` Y-coordinate tolerance, sorted top-to-bottom (`Y` descending) and left-to-right (`X` ascending). Horizontal column gaps (`gap > 28`) are separated with ` | ` so dates, locations, and side-aligned metadata remain distinguishable.
- **Typography Hints**: Each row computes the bold-character ratio from PDF font metadata (`fontName` / `fontFamily`) and marks lines with `>= 45%` bold text (`isBold`) to improve heading and project-title detection.
- **Annotation-to-Text Intersection**: `page.getAnnotations()` extracts link rectangles (`rect: [xMin, yMin, xMax, yMax]`) and intersects them against text items on matching baseline Y-coordinates (`row.y >= yMin - 1 && row.y <= yMax + 1`), attaching exact link labels (`linkDetails`) such as `"Internship Certificate"` or `"GitHub"` to their respective resume lines.

### 2. Hybrid Extraction Pipeline (`backend/src/services/llmExtractor.ts` & `resumeParser.ts`)
To guarantee reliable extraction both with and without an external LLM key:
- **Deterministic Baseline First**: `parseResumeDeterministically()` always runs first. It segments headings (`About`, `Experience`, `Education`, `Skills`, `Projects`, `Certifications`), keeps wrapped multi-line bullet points merged rather than splitting them into fragments, pairs degrees cleanly with their institutions, classifies technologies across five categories (`programmingLanguages`, `frontend`, `backend`, `databases`, `tools`), and maps line links into `experience[].links`, `projects[].extraLinks`, `certifications[].links`, and `contact.extraLinks`.
- **Optional Gemini Structured Refinement**: When `GEMINI_API_KEY` is configured in `backend/.env`, `extractStructuredPortfolio()` prompts the Gemini `generateContent` endpoint (`temperature: 0.1`, `responseMimeType: 'application/json'`, 12-second `AbortSignal.timeout`) with both reconstructed resume text and explicit line-to-hyperlink mappings.
- **Resilient Model Fallback**: Requests step through `GEMINI_MODEL` (if set) -> `gemini-flash-lite-latest` -> `gemini-2.5-flash-lite` -> `gemini-flash-latest` -> `gemini-3-flash-preview`, caching `404` unavailable models per process and seamlessly falling back to the deterministic parse output on `429`, `5xx`, timeout, or malformed JSON. Missing links in Gemini output are reconciled with deterministic links via `combineLinks()`.

### 3. Strict Grounding & Graceful Missing-Section Handling
Per project requirements, the generated portfolio **never invents personal details or renders empty placeholder sections**:
- Sections (`summary`, `experience`, `education`, `skills`, `projects`, `certifications`, `contact`) remain `undefined` when absent from the resume.
- `PortfolioPage.tsx` and `PreviewPage.tsx` conditionally compute chapter availability (`hasForeword`, `hasChronicle`, `hasProjects`, `hasContact`) and omit missing sections from both the page body and the Diary Index navigation.
- Sample portrait assets (`avatar_alex.jpg`) are gated to the synthetic Alex Sharma sample (`sourceFile.isSample`); uploaded resumes render a clean typography initials monogram instead.

### 4. URL/Email Sanitization & Security Hygiene (`urlValidator.ts` & `formatters.ts`)
- Both backend (`sanitizeExternalUrl`, `sanitizeEmail`) and frontend (`getSafeExternalUrl`, `getSafeDemoTarget`, `getSafeEmail`) reject placeholder values (`N/A`, `none`, `--`, `#`), block unsafe protocols (`javascript:`, `data:`, `vbscript:`, `file:`, `tel:`), verify dot-containing valid hostnames, and omit broken links rather than rendering dead `<a>` targets.
- CORS origin matching (`createApp()` in `app.ts`) reads comma-separated `CORS_ORIGIN` values (supporting wildcard subdomains such as `https://*.vercel.app`) and returns structured `403 CORS_FORBIDDEN` errors on unauthorized origins.

### 5. Error Handling & Edge Cases
- **Upload Validation (`resumes.ts` & `app.ts`)**: Rejects non-PDF files (`400 UNSUPPORTED_FILE_TYPE`), missing files (`400 MISSING_FILE`), oversized payloads > 10 MB via Multer (`413 LIMIT_FILE_SIZE`), spoofed headers (`400 INVALID_PDF_FORMAT`), and encrypted/unreadable PDFs (`422 PDF_PARSE_FAILED`).
- **Handle Lookup Recovery (`PortfolioPage.tsx`)**: Navigating to an unknown `/portfolio/:handle` triggers `loadPortfolioByHandle()`; on `404`, an inline non-blocking notice banner explains the missing handle and lets visitors jump back to the active folio.

### 6. Trade-offs & Known Limitations
- **In-Memory Store (`portfolioStore.ts`)**: Portfolios are stored in an in-memory `Map` (seeded with synthetic `alex-sharma`) so reviewers can run the entire stack locally without provisioning a database. Restarting the backend clears uploaded records; replacing `PortfolioStore` with PostgreSQL or MongoDB is isolated to one service module.
- **Image-Only / Scanned PDFs**: Extraction relies on embedded PDF text streams (`pdfjs-dist`); pure image-scan PDFs without OCR text return a clear `422 PDF_PARSE_FAILED` prompt rather than fabricated content.

---

## Tech Stack

- **Frontend (`frontend/`)**: React 19, TypeScript, Vite 8, React Router 7, Tailwind CSS 3 (`@tailwindcss/forms`), Lucide React, `oxlint`
- **Backend (`backend/`)**: Node.js 20+, Express 5, TypeScript, Multer 2 (`memoryStorage`), `pdfjs-dist`, native `fetch` (Gemini REST API), `node:test` + `supertest` + `pdfkit` for integration tests

---

## Project Structure

```text
portifolify/
├── frontend/
│   ├── public/
│   │   ├── images/                     # Stitch theme visual assets
│   │   └── samples/
│   │       └── Alex_Sharma_Resume.pdf  # Synthetic sample PDF resume
│   ├── src/
│   │   ├── components/                 # PortfolifyHeader, NightSkyStars, SocialIcons
│   │   ├── context/                    # PortfolioContext & upload/fetch state
│   │   ├── data/                       # Synthetic Alex Sharma sample data
│   │   ├── pages/                      # LandingPage, ProcessingPage, PreviewPage, PortfolioPage
│   │   ├── services/api.ts             # Typed REST client
│   │   ├── types/portfolio.ts          # Shared frontend schema
│   │   └── utils/formatters.ts         # Safe URL/email/file-size helpers
│   ├── .env.example
│   ├── vercel.json                     # SPA rewrite rules for Vercel
│   └── vite.config.ts                  # Proxies /api -> http://localhost:5000
├── backend/
│   ├── scripts/generateSamplePdf.ts    # Generates synthetic Alex_Sharma_Resume.pdf
│   ├── src/
│   │   ├── data/samplePortfolio.ts
│   │   ├── routes/
│   │   │   ├── resumes.ts              # POST /api/resumes/upload, POST /api/resumes/sample
│   │   │   └── portfolios.ts           # GET /api/portfolios, GET /api/portfolios/:idOrHandle
│   │   ├── services/
│   │   │   ├── pdfExtractor.ts         # PDF validation, spatial line & link extraction
│   │   │   ├── resumeParser.ts         # Deterministic structured parser
│   │   │   ├── llmExtractor.ts         # Optional Gemini extractor with fallback chain
│   │   │   └── portfolioStore.ts       # In-memory store seeded with alex-sharma
│   │   ├── utils/
│   │   │   ├── appError.ts
│   │   │   └── urlValidator.ts         # Strict URL/email sanitization
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/api.test.ts               # Integration tests (node:test + supertest + pdfkit)
│   └── .env.example
├── render.yaml
└── README.md
```

---

## Setup & Running Locally

### Prerequisites
- **Node.js 20+** and **npm**

### 1. Start the Backend (`http://localhost:5000`)

```bash
cd backend
npm install
cp .env.example .env   # Optional: add GEMINI_API_KEY if you want LLM-assisted parsing
npm run dev
```

### 2. Start the Frontend (`http://localhost:5173`)

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
- Upload any PDF resume (or download/re-upload the synthetic sample PDF at `/samples/Alex_Sharma_Resume.pdf`, or click **Try Sample (Alex Sharma)**).
- Vite proxies all `/api/*` requests directly to `http://localhost:5000`.

---

## API Reference & Environment Variables

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Service metadata and available endpoints |
| `GET` | `/api/health` | Health check and whether `GEMINI_API_KEY` is configured (`llmEnabled`) |
| `POST` | `/api/resumes/upload` | Accepts `multipart/form-data` (`resume` PDF field, max 10 MB), extracts & structures portfolio data (`201`) |
| `POST` | `/api/resumes/sample` | Loads/returns the synthetic Alex Sharma portfolio (`200`) |
| `GET` | `/api/portfolios` | Lists generated portfolios currently in memory (`200`) |
| `GET` | `/api/portfolios/:idOrHandle` | Fetches a generated portfolio by UUID or handle (`200` or `404`) |

### Error Response Format
Errors return JSON `{ "error": { "code": "...", "message": "..." } }`:
- `400 UNSUPPORTED_FILE_TYPE` / `MISSING_FILE` / `INVALID_PDF_FORMAT`
- `403 CORS_FORBIDDEN`
- `404 NOT_FOUND`
- `413 LIMIT_FILE_SIZE`
- `422 PDF_PARSE_FAILED`

### Environment Variables

**`backend/.env`** (see `backend/.env.example`):
- `PORT` — Server port (default: `5000`)
- `CORS_ORIGIN` — Comma-separated allowed origins (default: `http://localhost:5173,http://localhost:4173`)
- `GEMINI_API_KEY` — Optional Google Gemini API key for AI-assisted structured extraction; omitted by default so deterministic parsing runs with zero keys
- `GEMINI_MODEL` — Preferred Gemini model name (example in `backend/.env.example`: `gemini-flash-lite-latest`)

**`frontend/.env`** (see `frontend/.env.example`):
- `VITE_API_BASE_URL` — Optional backend base URL for production builds (leave unset in local dev to use Vite's `/api` proxy)

---

## Verification & Tests

```bash
# Backend unit & API integration tests + TypeScript build
cd backend
npm test
npm run build

# Frontend TypeScript build + oxlint check
cd ../frontend
npm run build
npm run lint
```

---

## Deploying to Render (Backend) & Vercel (Frontend)

### 1. Deploy Backend on Render
1. In Render, create a **New Web Service** (or **Blueprint** using `render.yaml`) connected to `princepandey3/portfolify`.
2. Set:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add Environment Variables:
   - `CORS_ORIGIN`: your Vercel URL (e.g. `https://your-app.vercel.app,https://*.vercel.app`)
   - `GEMINI_API_KEY`: *(optional)* your Google Gemini API key
   - `GEMINI_MODEL`: `gemini-flash-lite-latest`

### 2. Deploy Frontend on Vercel
1. In Vercel, **Import Project** `princepandey3/portfolify`.
2. Set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite` (Build: `npm run build`, Output: `dist`)
3. Add Environment Variable:
   - `VITE_API_BASE_URL`: your Render backend URL (e.g. `https://portfolify-api.onrender.com`, without a trailing slash)
4. `frontend/vercel.json` is included so client-side routes (`/processing`, `/preview`, `/portfolio/:handle`) work cleanly on direct page reloads.
