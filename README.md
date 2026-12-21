# ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)

Non-partisan, source-backed civic information platform for Gujarat's elected representatives across tiers of governance.

Every fact displayed on the platform—from election margins and Form 26 asset affidavits to legislative activity and court case statuses—is linked to a primary or verified public source, presented in an equal-treatment layout with multi-script support (**Gujarati**, **Hindi**, and **English**).

> Read the full governance and neutrality rules in [METHODOLOGY.md](./METHODOLOGY.md).

---

## Core Features

- **Civic Scope Landing & Unified Politician Finder (`#landing`, `#finder`)**:
  - **Home / Landing**: Calm dark-default Material 3 entry view displaying live Gujarat scope KPIs and pure-SVG donut & stacked-bar charts (assembly party split, seat reservations, and Form 26 disclosures), plus direct tool links.
  - **Politician Finder (`/api/v1/locate`, `/api/v1/politicians`)**: Combines **Find by Area** (Representation Ladder by District, Assembly Constituency, Taluka, Gram Panchayat, Municipal Corporation & Ward, 6-digit PIN code with disambiguation, GPS coordinates, and 4 quick-pick examples) with **Search All Representatives** (Gujarati, Devanagari, and Latin multi-script phonetic search, quick governance-tier chips including `former`, and alphabetical neutral sorting).
- **Equal-Treatment Politician Dossiers (`/api/v1/politicians/:id`)**: Identical template and field ordering regardless of party affiliation, displaying:
  - Offices held & party history
  - Statutory Form 26 affidavits over time
  - Balanced record: **Legal Cases** (following the presumption-of-innocence taxonomy `allegation → fir → chargesheet → trial → convicted / acquitted / discharged / quashed / closed` and dual-reviewer gate) alongside **Work & Achievements**
  - Legislative attendance and performance metrics
- **Elections in My Region (`/api/v1/elections`)**: Historical and scheduled election views with candidate vote shares, margins, NOTA counts, and party-switch context.
- **Gujarat 34-District & 182-Seat Insights Explorer (`/api/v1/insights`)**: Interactive 34-district grid (including Vav-Tharad) with regional filters (Kachchh, North, Saurashtra, Central, South), pure-SVG party & reservation charts, dominant-party dots, and per-district constituency drill-downs.
- **Side-by-Side Representative Comparison (`/api/v1/compare`)**: Equal-treatment comparison matrix with neutral quick presets, comparative asset/legal bars, and a floating Compare Dock to compare any two representatives across assets, liabilities, education, income, Form 26 legal case counts, election results, achievements, and legislative activity.
- **Hybrid Material 3 Workspace & Navigation (`apps/web/src/ui/styles/`, `motion.js`, `chrome.js`)**: Desktop 88px Navigation Rail (`>=768px`) and mobile Bottom Navigation Bar + "More" sheet (`<768px`) switching across 6 workspace views (`Home`, `Finder`, `Districts`, `Elections`, `Compare`, `Method`) with hash routing, persistent dark-default/light theme toggle, snackbar notifications, viewport-clamped tooltips, right-side dossier sheet, and reduced-motion-safe ripples and transitions.
- **Methodology, 9-Stage Legal Taxonomy, Corrections & Open Data (`/api/v1/corrections`, `/api/v1/changelog`)**: Interactive 9-stage presumption-of-innocence taxonomy, public citizen error-reporting and representative right-of-reply modal, immutable public change log, and folded Open Data / OpenAPI links.
- **Open Data, SEO & Server-Rendered Pages (`/api/openapi.json`, `/api/v1/export/*`, `/politicians/:id`, `/methodology`)**: Machine-readable JSON exports, OpenAPI 3.1 specification, crawlable SSR politician & methodology pages (with header/footer navigation, JSON-LD metadata, and `/?politician=<id>` workspace deep links), `hreflang` language routes (`/gu/`, `/hi/`, `/en/`), `/sitemap.xml`, and `/robots.txt`.
- **Privacy, Performance & Security by Design**: Zero third-party analytics/tracking cookies, self-hosted `.woff2` fonts, OWASP ASVS L2 HTTP security headers (CSP, HSTS, `X-Frame-Options: DENY`), gzip compression, per-IP API rate limiting, keyboard modal focus trapping, and automated DPDP Act data-minimization checks blocking private fields (Aadhaar, PAN, personal phone/email, home address).

---

## Repository Structure

```text
.
├── apps/
│   └── web/                  # Pure Node.js HTTP server, SSR/workspace UI, modular CSS (ui/styles/), OpenAPI & fonts
├── packages/
│   ├── core/                 # Domain constants, legal taxonomy, source & privacy validators
│   ├── database/             # JSON-backed data store, query engine & SQL schema migrations
│   └── search/               # Multi-script (Gujarati / Hindi / English) & phonetic search engine
├── services/
│   └── ingestion/            # Data ingestion pipelines & automated quality audit report
├── data/
│   ├── boundaries/           # Gujarat boundary GeoJSON
│   ├── pincodes/             # PIN code to constituency mapping
│   └── tier1/                # Verified datasets (sources, people, constituencies, affidavits, cases, etc.)
├── infra/
│   └── terraform/            # AWS ap-south-1 (Mumbai) Terraform baseline & WAF rules
├── tests/                    # Acceptance, governance, search, tier2-4, and UAT test suites
├── METHODOLOGY.md            # Neutrality, source hierarchy & public data governance charter
└── package.json              # NPM workspaces configuration
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended; uses built-in `node:http`, `node:test`, `node:fs`, and ESM workspaces with zero external runtime dependencies)

### Run Locally

```bash
# Start the web server (defaults to http://localhost:3000)
npm start
```

Set `PORT` to bind to a custom port:

```bash
PORT=8080 npm start
```

### Run Tests & Data Quality Audits

```bash
# Run all test suites (acceptance, governance, search, tier2-4, UAT)
npm test

# Run the automated data quality & privacy audit
npm run test:quality
```

---

## Key API Endpoints

Full specification available at `/api/openapi.json` (`apps/web/src/openapi.json`).

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/locate` | Resolve representation ladder by constituency, district, local body, ward, PIN code, or coordinates |
| `GET` | `/api/v1/politicians` | Neutral paginated directory with multi-script query filtering |
| `GET` | `/api/v1/politicians/:id` | Complete representative dossier (affidavits, cases, achievements, legislative performance) |
| `GET` | `/api/v1/constituencies` | List Vidhan Sabha (182) and Lok Sabha (26) constituencies |
| `GET` | `/api/v1/local-bodies` | List Municipal Corporations (17), District Panchayats (34), Municipalities, Taluka & Gram Panchayats |
| `GET` | `/api/v1/local-bodies/:id/wards` | List wards and corporators for a municipal corporation |
| `GET` | `/api/v1/districts` | List Gujarat districts (34, including Vav-Tharad) |
| `GET` | `/api/v1/insights` | Statewide and per-district (34 districts, 182 ACs) factual insights explorer |
| `GET` | `/api/v1/compare` | Equal-treatment side-by-side comparison of two representatives (`?a=&b=`) |
| `GET` | `/api/v1/elections` | Regional election results and schedules |
| `POST` | `/api/v1/corrections` | Submit an error report, source citation, or representative right-of-reply |
| `GET` | `/api/v1/changelog` | Immutable public log of data modifications |
| `GET` | `/api/v1/boundaries` | Gujarat boundaries GeoJSON |
| `GET` | `/api/v1/export/politicians.json` | Open data JSON export of indexed representatives |
| `GET` | `/api/v1/export/elections.json` | Open data JSON export of election datasets |
| `GET` | `/politicians/:id` | Server-rendered representative dossier page (HTML + JSON-LD) |
| `GET` | `/methodology`, `/sitemap.xml`, `/robots.txt` | Standalone methodology page and search-engine discovery routes |

---

## Governance & Data Scope

- **Phase 1 Scope**: Gujarat State (34 districts, 182 Vidhan Sabha seats, 26 Lok Sabha seats, 11 Rajya Sabha seats, 17 Municipal Corporations, plus pilot Tier 3/4 panchayat and municipality records with explicit `"Data not yet available"` coverage badges where official machine-readable records are pending).
- **Non-Partisan Guarantee**: Sorting by party, popularity, or editorial score is prohibited in the data layer; all legal matters follow strict statutory/judicial status labels without editorial characterization.

---

## License

- **Source Code**: `AGPL-3.0-or-later` (see `package.json`)
- **Open Data / API**: Structured public datasets are documented for civic transparency under `ODbL / CC-BY-4.0` attribution to original statutory sources (ECI, SEC Gujarat, GLA, Sansad, eCourts, ADR/Form 26).
