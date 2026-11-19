# AeroPass — Swiss-Grid Aviation Dispatch, Polar Telemetry Portal, Boarding Dossier & Route Card Kit

**Every flight fix, gate change, and boarding stub — computed from one PNR telemetry record.**  
AeroPass is a complete multi-format aviation operations and passenger communications kit built with **[Hyper Elements](https://github.com/hyper-elements/hyper-elements) (`@hyper-elements/react`)**. Designed in the tradition of Swiss international airline typography and Vignelli airport signage — warm alabaster ticket stock (`#F4F2EA`), carbon tarmac ink (`#0D1117`), international safety orange (`#FF4400`), and polar telemetry cobalt (`#0047AB`).

![AeroPass Multi-Format Showcase](docs/screenshots/hero-composite.png)

---

## The Story

International Flight **Helvetia Airlines `LX 160`** (Airbus A350-900, Registration `HB-JMA`) from **Zurich (`ZRH / LSZH`)** to **Tokyo Haneda (`HND / RJTT`)** via the Arctic Polar Corridor has a last-minute widebody stand reallocation at Zurich Dock E: **Gate `E42` is reassigned to Gate `E18`** ahead of boarding at `12:15 CET`.

At the same time, upper-level polar jet-stream tailwinds (`+33 kt` average, peaking at `+54 kt` over Novaya Zemlya at `73.8°N`, `FL390`) shave **18 minutes** off the scheduled 12h 15m block time. **AeroPass** turns that single flight operations and booking record (`PNR: HK9X4M`, Passenger **Dr. Elena Vance**, Seat `04A · Business Studio`) into every format an airline and passenger need.

---

## One Flight Record In (`src/data.ts`), Everything Computed Out

All four Hyper Elements roots (`<Email>`, `<Page>`, `<Document>`, `<Canvas>`) plus the governed `<GateDispatchTemplate>` brand template render from one structured record in [`src/data.ts`](src/data.ts). Nothing derived is typed by hand:

- **Spherical Geodesic & Waypoint Math:** Real Haversine great-circle distance (**9,588 km / 5,177 NM** direct chord vs. **10,146 km / 5,478 NM** across 7 polar navigation fixes: `ZRH → HEL → BAREN → NOVYA → TIKSI → COMET → HND`) and forward azimuth bearing (**`37.8° NE`**) are calculated directly from latitude/longitude coordinates.
- **Waypoint Crossing & Groundspeed Integration:** Each fix integrates segment distance divided by true airspeed plus polar wind component (`TAS + Wind = GS`, peaking at **`548 kt`** at `FL390`) to compute cumulative progress and UTC crossing timestamps.
- **Deterministic 21×21 IATA BCBP 2D Aztec Barcode Matrix:** The official IATA Bar Coded Boarding Pass string (`M1VANCE/ELENA DR      EHK9X4M ZRHHNDLX 0160 324C004A0014 148>5181WW6324BLX 0862491084721`) is hashed via FNV-1a with central Aztec bullseye finder rings into a 21×21 boolean matrix and drawn as pure `<Svg>` `<Rect>` modules.
- **ICAO Carbon & 15% SAF Ledger:** Computes gross A350-900 Business cabin emissions (**`1,607 kg CO₂`**), applies the verified **15% Sustainable Aviation Fuel (SAF)** blend reduction (**`-241 kg CO₂`**), and reconciles the **CHF 3,365.00** IATA fare and tax table.

---

## The Five Hyper Elements Outputs

| Root / Entry | Output File(s) | What It Renders |
| :--- | :--- | :--- |
| **`<Email>`** (`600px`) | `out/gate-change-email.html`<br>`out/gate-change-email.txt`<br>`out/email-clients/*.html` | **Operational Gate Change & Boarding Dispatch Email** — Safety-orange `E42 → E18` banner, tabular boarding pass coupon, Skymetro transit advisory, email-safe polar waypoint table (zero SVG for Classic Outlook Windows compatibility), and ULD baggage manifest. |
| **`<Page>`** (`1140px`) | `out/flight-telemetry-page.html`<br>`out/flight-telemetry-page.txt` | **Live Flight Telemetry & Boarding Center Web Portal** — Features a custom `<Svg>` Polar Geodesic Vector Route Map with Eurasia/Arctic landmass dot-matrix, scannable 2D Aztec boarding stub, 7-fix navigation log, and IATA receipt. |
| **`<Document>`** (`A4`, 2 pages) | `out/boarding-dossier.pdf`<br>`out/boarding-dossier.html` | **2-Page Printable Boarding Pass Dossier & IATA Tax/SAF Certificate PDF** — Rendered server-side via `renderPdf()` (`@hyper-elements/react/pdf`) with `<PageHeader>`, `<PageFooter>`, and `<PageNumber />`. Page 1 holds the boarding pass coupon, Aztec barcode, and polar route chart; Page 2 holds the itemized CHF 3,365.00 IATA receipt and ICAO SAF carbon attestation. |
| **`<Canvas>`** (`1200×630`) | `out/boarding-route-card.png`<br>`out/boarding-route-card.svg` | **Dark-Mode Swiss Flight Route & Boarding Card** — Rendered server-side via `renderImage()` (`@hyper-elements/react/image`) with embedded WOFF fonts (`Archivo`, `Inter`, `JetBrains Mono`). Combines the dark polar geodesic vector map with an alabaster boarding coupon and 2D Aztec barcode. |
| **`template()`** (`Brand Template`) | `out/brand-template-dispatch.html` | **Governed Airline Brand Template (`helvetia.GateDispatch`)** — Built with `@hyper-elements/react/template` and `@hyper-elements/lint`, enforcing typed fields, a restricted `advisorySlot` (`allow: [Column, Heading, Text, Button, Link]`), domain whitelisting, and overflow rules. |

---

## Visual Previews

### 1. `<Canvas>` — 1200×630 Flight Route & Boarding Card (`out/boarding-route-card.png`)
![AeroPass Canvas Boarding Route Card](docs/screenshots/canvas-card.png)

### 2. `<Page>` — 1140px Responsive Flight Telemetry & Boarding Center (`out/flight-telemetry-page.html`)
![AeroPass Web Telemetry Portal](docs/screenshots/page-full.png)

### 3. `<Email>` — 600px Outlook & Gmail Safe Operational Dispatch (`out/gate-change-email.html`)
![AeroPass Gate Change Email](docs/screenshots/email-preview.png)

### 4. `<Document>` — 2-Page A4 Printable Boarding Dossier & IATA Receipt PDF (`out/boarding-dossier.pdf`)
![AeroPass 2-Page Printable Dossier](docs/screenshots/document-print.png)

---

## How Hyper Elements Was Used

1. **Unified Brand Theme (`defineTheme` in [`src/theme.ts`](src/theme.ts)):** Defines the Swiss aviation color tokens, type scale (`Archivo` headings, `Inter` body copy, `JetBrains Mono` telemetry labels), button variants (`ink`, `outline`), and card primitives once, shared across all roots.
2. **Format-Aware Shared Components ([`src/components.tsx`](src/components.tsx)):**
   - `<PolarGeodesicSvgMap />` uses Hyper Elements' native `<Svg>`, `<Rect>`, `<Line>`, `<Path>`, `<Circle>`, and `<Polygon>` primitives to project real latitude/longitude waypoints onto a polar graticule with a landmass dot matrix.
   - `<AztecBarcodeSvg />` renders the 21×21 IATA BCBP 2D matrix directly as vector `<Rect>` modules inside `<Page>`, `<Document>`, and `<Canvas>`.
   - `<EmailPolarWaypointTable />` provides an `<Svg>`-free tabular telemetry representation for `<Email>` so Classic Outlook on Windows (Word rendering engine) renders the dispatch with zero degradation.
3. **Brand Template Guardrails ([`src/template.tsx`](src/template.tsx)):** Uses `template()` and `field.slot()` from `@hyper-elements/react/template` paired with `lint({ kind: "transactional" })` from `@hyper-elements/lint`.
4. **Validation, Outlines & Local Email-Client Simulation ([`src/render.tsx`](src/render.tsx) & [`src/check.tsx`](src/check.tsx)):**
   - Every root is checked with `validate()` before rendering, and structural text trees are exported via `outline()` (`out/*.outline.txt`) for AI agent inspection.
   - `renderInEmailClients()` from `@hyper-elements/email-clients` generates **7 local email client previews** (`outlook.html`, `outlook-com.html`, `outlook-com.mac.html`, `gmail.html`, `gmail.mac.html`, `apple-mail.html`, `apple-mail.iphone.html`) in `out/email-clients/`.
   - **Validation Result:** **`0 errors, 0 warnings`** across all four roots, PDF renderer, Canvas image renderer, Brand Template, and email-client checks.

---

## Reproduce & Run Locally

Requires **Node.js 20+**. All fonts (`Archivo`, `Inter`, `JetBrains Mono` in `.woff`) are bundled locally in `assets/fonts/` — zero external network requests or API keys are required.

```bash
# 1. Install dependencies
npm install

# 2. Validate & render all outputs into out/ (HTML, TXT, 2-page PDF, PNG, SVG, outlines, and 7 email-client previews)
npm run build

# 3. Run the standalone zero-warning validation & outline check
npm run check

# 4. (Optional) Regenerate the documentation screenshots in docs/screenshots/
npm run screenshots
```

---

## Repository Structure

```text
AeroPass/
├── assets/fonts/          # Bundled Archivo, Inter & JetBrains Mono WOFF fonts for deterministic PDF/PNG rendering
├── docs/screenshots/      # Rendered screenshots (hero-composite, canvas-card, page-full, email-preview, document-print)
├── out/                   # Generated HTML, plain-text, A4 PDF, PNG, SVG, structural outlines & 7 email-client previews
└── src/
    ├── data.ts            # Single PNR record + Haversine geodesic math, waypoint integrator, SAF carbon & 2D Aztec matrix
    ├── theme.ts           # Shared defineTheme() Swiss-grid palette and typography scale
    ├── components.tsx     # Shared masthead, gate banner, <Svg> polar geodesic map, <Svg> Aztec barcode & email tables
    ├── email.tsx          # <Email> root (600px gate change & boarding dispatch)
    ├── page.tsx           # <Page> root (1140px live flight telemetry & boarding portal)
    ├── document.tsx       # <Document> root (2-page A4 boarding dossier & IATA receipt PDF)
    ├── canvas.tsx         # <Canvas> root (1200x630 dark-mode flight route & boarding card)
    ├── template.tsx       # template() brand template (helvetia.GateDispatch) with @hyper-elements/lint rules
    ├── check.tsx          # Standalone validation & outline() inspector (exits non-zero on any error or warning)
    ├── render.tsx         # Full multi-format build pipeline (render, renderPdf, renderImage, renderInEmailClients)
    └── screenshots.ts     # Playwright screenshot & hero composite generator
```
