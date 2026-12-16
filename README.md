# Portfolify — AI Resume to Portfolio Generator

A full-stack web application that transforms an uploaded PDF resume into a responsive, modern personal portfolio website without manual data entry.

Built with **React + TypeScript + Tailwind CSS** (`frontend/`) and **Node.js + Express + TypeScript** (`backend/`).

---

## Tech Stack

### Frontend (`frontend/`)
- **React 19** + **TypeScript** + **Vite**
- **React Router** (`react-router-dom`) for connected multi-screen navigation
- **Tailwind CSS** with custom Stitch Diary Design System tokens (`#9A3412` terracotta accent, `#FAF6EE` cream paper & `#F3EDE0` parchment surfaces, `#261F18` espresso ink, and `Playfair Display`, `Lora`, `Courier Prime` typography)
- **Lucide React** icons

### Backend (`backend/`)
- **Node.js** + **Express** + **TypeScript**
- **Multer** (`memoryStorage`, 10 MB limit, `.pdf` MIME/extension + `%PDF-` magic-header validation)
- **PDF.js (`pdfjs-dist`)** for coordinate-aware line reconstruction and embedded PDF hyperlink extraction
- **Hybrid Resume Parser**:
  - Built-in deterministic section-based parser (works out of the box with zero external API keys)
  - Optional **Gemini API** structured extractor when `GEMINI_API_KEY` is configured in `backend/.env`

---

## Project Structure

```text
portifolify/
├── frontend/
│   ├── public/
│   │   ├── images/                     # Portfolio preview visual assets
│   │   └── samples/
│   │       └── Alex_Sharma_Resume.pdf  # Synthetic sample PDF resume
│   ├── src/
│   │   ├── components/                 # Shared header, night-sky stars & social icons
│   │   ├── context/                    # PortfolioContext & upload state
│   │   ├── data/                       # Synthetic Alex Sharma sample data
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx         # / — Scenic hero, PDF dropzone, Chapters, Craft & Editions
│   │   │   ├── ProcessingPage.tsx      # /processing — 5-stage diary progress & error handling
│   │   │   ├── PreviewPage.tsx         # /preview — Bound journal Desktop/Mobile preview frame
│   │   │   └── PortfolioPage.tsx       # /portfolio/:handle — vCard diary portfolio with index sidebar
│   │   ├── services/api.ts             # Typed REST client
│   │   └── types/portfolio.ts
│   ├── .env.example
│   └── vite.config.ts                  # Proxies /api -> http://localhost:5000
├── backend/
│   ├── scripts/generateSamplePdf.ts    # Generates synthetic sample PDF
│   ├── src/
│   │   ├── data/samplePortfolio.ts
│   │   ├── routes/
│   │   │   ├── resumes.ts              # POST /api/resumes/upload, POST /api/resumes/sample
│   │   │   └── portfolios.ts           # GET /api/portfolios, GET /api/portfolios/:idOrHandle
│   │   ├── services/
│   │   │   ├── pdfExtractor.ts         # PDF validation, line reconstruction, link extraction
│   │   │   ├── resumeParser.ts         # Deterministic structured parser
│   │   │   ├── llmExtractor.ts         # Optional Gemini extraction with deterministic fallback
│   │   │   └── portfolioStore.ts       # In-memory generated portfolio store
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/api.test.ts               # Integration tests (node:test + supertest + pdfkit)
│   └── .env.example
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

## API Endpoints & Configuration

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check and whether `GEMINI_API_KEY` is configured |
| `POST` | `/api/resumes/upload` | Accepts `multipart/form-data` (`resume` PDF field, max 10 MB), extracts & structures portfolio data |
| `POST` | `/api/resumes/sample` | Loads the synthetic Alex Sharma portfolio |
| `GET` | `/api/portfolios` | Lists generated portfolios in memory |
| `GET` | `/api/portfolios/:idOrHandle` | Fetches a generated portfolio by ID or handle |

### Optional Environment Variables

**`backend/.env`** (see `backend/.env.example`):
- `PORT` — Server port (default: `5000`)
- `CORS_ORIGIN` — Comma-separated allowed origins (default: `http://localhost:5173,http://localhost:4173`)
- `GEMINI_API_KEY` — Optional Google Gemini API key for AI-assisted structured extraction; when omitted, the deterministic parser handles extraction automatically
- `GEMINI_MODEL` — Gemini model name (default: `gemini-2.5-flash`)

**`frontend/.env`** (see `frontend/.env.example`):
- `VITE_API_BASE_URL` — Optional backend base URL for production builds (leave unset in local dev to use Vite's `/api` proxy)

---

## Implementation Approach

1. **PDF Extraction (`pdfExtractor.ts`)**: Validates the `%PDF-` signature before parsing with `pdfjs-dist`. Reconstructs logical lines by grouping text runs on matching Y-coordinates and sorting left-to-right by X-coordinate, while also extracting hyperlink annotations (`mailto:`, GitHub, LinkedIn, project URLs).
2. **Graceful Data Handling (`resumeParser.ts` & `PortfolioPage.tsx`)**: Parses About, Experience, Education, categorized Technical Skills, Projects, Certifications, and Contact links strictly from content present in the PDF. Sections without extracted data remain `undefined` and are hidden automatically on the generated portfolio (and from the portfolio navbar) without inventing details.
3. **Resilient Error Handling**: Rejects non-PDF files (`400 UNSUPPORTED_FILE_TYPE`), spoofed/corrupted PDFs (`400 INVALID_PDF_FORMAT` / `422 PDF_PARSE_FAILED`), and oversized files (`413 LIMIT_FILE_SIZE`), surfacing clear recovery prompts on the processing screen.

---

## Verification & Tests

```bash
# Backend unit & API integration tests + TypeScript build
cd backend
npm test
npm run build

# Frontend TypeScript build + lint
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
