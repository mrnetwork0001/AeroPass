# AeroPass

**A Hyper Elements template that turns one flight record into everything an airline sends when a gate changes: the passenger email, a live web page, a printable A4 boarding PDF and a share card.**

You give AeroPass one record: a booking, a gate change and the flight's waypoints. It computes the rest (distances, the time each waypoint is crossed, the jet stream's effect, the arrival time, CO₂, fares and a scannable boarding-pass barcode) and renders four formats from one theme. Two locked brand templates let an AI agent write the gate-change email, or a delay or cancellation notice, without breaking the brand. Everything is measured by one result: **`npm run check` reports 0 errors and 0 warnings for every output of both flights.**

Built for the Hyper Elements Template Challenge (November 2026) · **Helvetia Airlines is fictional** · Gallery: [mrnetwork0001.github.io/AeroPass](https://mrnetwork0001.github.io/AeroPass/) · Code: [github.com/mrnetwork0001/AeroPass](https://github.com/mrnetwork0001/AeroPass)

**Judges, start here:** the **[rendered gallery](https://mrnetwork0001.github.io/AeroPass/)** (GitHub Pages) opens every output as a reader sees it: both flights' emails, pages, PDFs and cards, all 22 email-client previews and the email an agent wrote. Then scan the Aztec code in [`out/boarding-dossier.pdf`](out/boarding-dossier.pdf) with a scanner that reads Aztec (Google Lens does; some phone camera apps read only QR codes), and read the two generated reports: [22 email-client previews, 0 issues](out/email-clients/REPORT.md) and the [agent demo](out/agent-demo/REPORT.md). Everything is committed, so you don't need to install anything.

![20-second tour: the gallery, the flight page shrinking to phone width, and the boarding pass barcode decoded](docs/demo.gif)

*The 20-second tour above is recorded by `npm run demo-gif`: the gallery, the flight page going from desktop to phone width, and the share card's barcode decoded by ZXing.*

![AeroPass: one flight record to email, web page, A4 PDF and share card](docs/screenshots/hero-composite.png)

---

## Four outputs and two templates, nothing to install

| Output | What it is | See it without installing |
| --- | --- | --- |
| **`<Email>`**, 600px | The passenger's gate-change email: an orange `E42 → E18` banner, a boarding coupon, lounge and transit advice, a flight log built from tables (no SVG, so classic Outlook draws it intact) and a baggage manifest. 46 KB of HTML, under the 102 KB at which Gmail clips a message. | [rendered](https://mrnetwork0001.github.io/AeroPass/out/gate-change-email.html) · [plain text](out/gate-change-email.txt) · [22 client previews](https://mrnetwork0001.github.io/AeroPass/#checks-you-can-open) |
| **`<Page>`**, 1140px | A live flight page: an `<Svg>` route map fitted to the flight, the boarding stub with its barcode, a 7-waypoint navigation log with the true airspeed, wind and groundspeed for each leg, and the e-ticket receipt. On phones (`hidden` and `style.mobile`) it swaps in a phone-width map and a 3-column log and never scrolls sideways. | [rendered](https://mrnetwork0001.github.io/AeroPass/out/flight-telemetry-page.html) |
| **`<Document>`**, A4, 2 pages | Page 1 is the boarding pass and route brief; page 2 is the itemized fare receipt (CHF 3,365.00) and the CO₂ and sustainable aviation fuel (SAF) statement. Rendered to PDF by `renderPdf()` with bundled fonts. | [`out/boarding-dossier.pdf`](out/boarding-dossier.pdf) |
| **`<Canvas>`**, 1200×630 | A dark share card with the route map, the boarding coupon and the barcode, rendered to PNG and SVG by `renderImage()`. | [`out/boarding-route-card.png`](out/boarding-route-card.png) |
| **`template()`** | **`helvetia.GateDispatch`**, the brand template an agent fills. It fixes the masthead, banner, footer and styles, and opens 7 typed fields and one slot that takes only `Heading`, `Text`, `Button` and `Link`, with at most one heading and exactly one button. *The agent can write the email. It can't change the brand or link anywhere else.* | [rendered](https://mrnetwork0001.github.io/AeroPass/out/brand-template-dispatch.html) · [the agent's email](https://mrnetwork0001.github.io/AeroPass/out/agent-demo/accepted-dispatch.html) · [agent demo](out/agent-demo/REPORT.md) |
| **`template()`**, second message type | **`helvetia.DisruptionDispatch`**, a delay or cancellation notice through the same brand design ([`src/brand-chrome.tsx`](src/brand-chrome.tsx)) and slot rules. Its fields are stricter: `status` is a `prop.choice` of DELAYED or CANCELLED, times must match `HH:MM ZONE`, the flight number must be one of the airline's own (`XH` and digits), and the delay is 5 to 720 minutes. | [delay](https://mrnetwork0001.github.io/AeroPass/out/delay-dispatch.html) · [cancellation](https://mrnetwork0001.github.io/AeroPass/out/cancellation-dispatch.html) |

### More to explore

| Feature | What it is | Where |
| --- | --- | --- |
| **A second flight** | XH 22 Zurich → New York JFK. Westbound, it flies into the jet stream, so every output shows a headwind penalty where the Tokyo flight shows a tailwind saving. No output code changes. | [`src/scenarios/zrh-jfk.ts`](src/scenarios/zrh-jfk.ts) · [rendered email](https://mrnetwork0001.github.io/AeroPass/out/scenarios/zrh-jfk/gate-change-email.html) · [page](https://mrnetwork0001.github.io/AeroPass/out/scenarios/zrh-jfk/flight-telemetry-page.html) |
| **A barcode that scans** | The boarding pass data string follows the IATA (International Air Transport Association) Bar Coded Boarding Pass (BCBP) standard, version 6. It is encoded as a real Aztec symbol, the symbology on mobile boarding passes. `npm run verify-barcodes` decodes 5 rendered images with a separate decoder. | `npm run verify-barcodes` |
| **Email-client QA** | 22 previews: classic Outlook, Outlook.com, Outlook for Mac, Gmail (web, Android, iPhone), Apple Mail (Mac, iPhone), Yahoo and AOL, light and dark. A script opens each in Chrome and reads what that client changed. | [`out/email-clients/REPORT.md`](out/email-clients/REPORT.md) |
| **Agent demo** | Two accepted fills (a gate change and a delay) and eight rejected ones, each with the exact error code. It doubles as a test. | [`out/agent-demo/REPORT.md`](out/agent-demo/REPORT.md) |
| **Gallery page** | `index.html`, the landing page served by GitHub Pages: every output and check, rendered. It is itself a Hyper Elements `<Page>` ([`src/gallery.tsx`](src/gallery.tsx)), built from the same theme and both scenarios. | [mrnetwork0001.github.io/AeroPass](https://mrnetwork0001.github.io/AeroPass/) |
| **Demo GIF and social preview** | `npm run demo-gif` records the 20-second tour above; `npm run screenshots` also writes [`docs/social-preview.png`](docs/social-preview.png), the share card at GitHub's 1280×640 social-preview size. | [`docs/demo.gif`](docs/demo.gif) |
| **Outlines for agents** | `outline()` writes the structure of the email and page as text, with every block's width, so an agent can check a layout without a browser. | [`out/gate-change-email.outline.txt`](out/gate-change-email.outline.txt) |

![The gate-change email in 22 email-client previews](docs/screenshots/email-clients-grid.png)

## Why Hyper Elements is essential

Without Hyper Elements there would be four codebases, no shared checks and no way to let an agent write safely.

- **No Hyper Elements, no single design.** The masthead, gate banner, route map and barcode in [`src/components.tsx`](src/components.tsx) are written once and rendered by four different roots. The theme in [`src/theme.ts`](src/theme.ts) is defined once with `defineTheme()`.
- **No Hyper Elements, no vector map or barcode in a PDF and PNG.** The route map and the Aztec barcode are drawn with Hyper Elements' `<Svg>`, `<Rect>`, `<Line>`, `<Path>`, `<Circle>` and `<Polygon>`, which `renderPdf()` and `renderImage()` turn into PDF vectors and pixels.
- **No Hyper Elements, no guardrails for agents.** `template()`, `field.slot()` and `check()` from `@hyper-elements/react/template`, with `lint()` from `@hyper-elements/lint`, are what reject an off-brand element, a foreign link domain or vague link text ([`src/template.tsx`](src/template.tsx)).
- **No Hyper Elements, no email-client testing.** `emailClients()` checks the email against the 11 clients most email is read in on every build (9 from measured models, 2 from caniemail's support tables), and `renderInEmailClients()` writes the 22 previews ([`src/render.tsx`](src/render.tsx)).

## Architecture

AeroPass has four layers:
- **Data:** one file per flight in `src/scenarios/`.
- **Computation:** [`src/data.ts`](src/data.ts) turns a flight record into a dossier: geodesy, timing, wind, CO₂, fares, the BCBP string and the Aztec matrix.
- **Design:** the theme, the shared components, four roots and one brand template, all Hyper Elements.
- **Build and checks:** scripts that render every flight, validate every output, preview the email in 22 clients, run the agent demo and decode the barcodes.

There is no server, database or API key. The build runs offline on Node.js.

### System overview

```mermaid
flowchart LR
  subgraph Data["src/scenarios"]
    direction TB
    HND["zrh-hnd.ts<br/>XH 160 to Tokyo"]
    JFK["zrh-jfk.ts<br/>XH 22 to New York"]
  end

  subgraph Engine["src/data.ts"]
    direction TB
    GEO["Haversine distance<br/>and bearing"]
    TIME["Waypoint timing<br/>and wind effect"]
    BCBP["IATA BCBP string<br/>Aztec via bwip-js"]
  end

  subgraph Design["Hyper Elements design"]
    direction TB
    THEME["theme.ts<br/>defineTheme"]
    COMP["components.tsx<br/>map, barcode, banner"]
    ROOTS["Email, Page,<br/>Document, Canvas"]
    TPL["template.tsx<br/>helvetia.GateDispatch"]
  end

  subgraph Build["Build and checks"]
    direction TB
    RENDER["render.tsx<br/>render, renderPdf,<br/>renderImage"]
    CHECK["check.tsx<br/>validate and check"]
    QA["email-qa.ts<br/>22 previews in Chrome"]
    AGENT["agent-demo.tsx"]
    VERIFY["verify-barcodes.ts<br/>ZXing decode"]
  end

  OUT[("out/<br/>HTML, text, PDF,<br/>PNG, SVG, reports")]

  HND & JFK -- "selectScenario" --> Engine
  Engine -- "FLIGHT_DOSSIER" --> COMP
  THEME --> COMP --> ROOTS
  THEME --> TPL
  ROOTS --> RENDER & CHECK
  TPL --> CHECK & AGENT
  RENDER --> OUT
  OUT --> QA & VERIFY
```

**One computed record per flight.** Every output reads `FLIGHT_DOSSIER` from `src/data.ts` when it renders. It is a live ES module binding, so `selectScenario(id)` switches every output at once, and `render.tsx` and `check.tsx` loop over both flights in one process. The first flight renders into `out/`, the second into `out/scenarios/zrh-jfk/`.

**What the outputs never do.** No output computes a number or holds a story string of its own. Words that differ between routes (the route name, transit directions, the arrival note, the map's coastline) live in each scenario's `story` block. Words that depend on a result (TAILWIND SAVING or HEADWIND PENALTY, "(+1)" for a next-day arrival, N/S/E/W on coordinates) are computed.

### Who decides what

```mermaid
flowchart LR
  AGENTX["An AI agent"] -- "values for typed fields<br/>and one slot" --> CHK{"GateDispatch or<br/>DisruptionDispatch<br/>check()"}
  CHK -- "valid" --> HTML["render()<br/>the notice"]
  CHK -- "invalid" --> REJ["Rejected with<br/>error codes"]
  BRAND["The airline's<br/>brand-chrome.tsx"] -- "fixed parts and rules" --> CHK
```

| Who | Lives in | Can | Can never |
| --- | --- | --- | --- |
| **An agent filling the template** | a values object passed to `check()` | set the flight number, route, gates, boarding time and preview text within their lengths; write the advisory with `Heading`, `Text`, `Button` and `Link` (one heading at most, exactly one button) | change the masthead, banner, footer, spacing or styles; add an `Image`, `Html` or any other component; add a second call to action; link outside `*.helvetia.example`; ship "click here" link text |
| **The template** | [`src/template.tsx`](src/template.tsx) | fix the design, declare the fields and rules, and run the lint rules | be bypassed: `check()` decides before `render()` |
| **A scenario file** | `src/scenarios/*.ts` | supply a booking, gate change, waypoints, fares and route wording | set a computed number: distances, times, totals and the barcode always come from `data.ts` |
| **The build** | `src/render.tsx` | write files into `out/` | send an email or call a network service: it runs offline |

### From waypoints to every number

```mermaid
flowchart LR
  WP["Waypoints<br/>lat, lon, TAS, wind"] --> SEG["Haversine<br/>per leg"]
  SEG --> GS["Groundspeed<br/>TAS + wind"]
  GS --> AIR["Airborne time<br/>sum of legs"]
  SEG --> STILL["Still-air time<br/>legs at TAS"]
  AIR --> BLOCK["Block time<br/>+ taxi out and in"]
  BLOCK --> ETA["ETA and<br/>day offset"]
  AIR & STILL --> WIND["Wind effect<br/>saved or lost"]
  SEG --> CO2["CO₂ and SAF"]
  REC["Booking"] --> BC["BCBP v6 string"] --> AZ["Aztec matrix"] --> SVG["Svg Rects"]
```

Each leg's distance comes from the haversine formula on the waypoints' coordinates. Groundspeed is true airspeed (TAS) plus that leg's wind, so integrating leg by leg gives the time each waypoint is crossed after wheels-up. Flying the same legs at true airspeed alone gives the still-air time; the difference is what the wind saved or cost. The barcode path never touches the design: the BCBP string is built and checked field by field (the fixed part must be exactly 60 characters, and every length field is computed), encoded by bwip-js, and drawn as one `<Rect>` per run of dark modules.

### One build, end to end

```mermaid
sequenceDiagram
  autonumber
  participant N as npm run build
  participant D as data.ts
  participant H as Hyper Elements
  participant F as out/
  loop each scenario
    N->>D: selectScenario(id)
    D-->>N: computed dossier
    N->>H: validate() every root
    H-->>N: diagnostics, 0 errors expected
    N->>H: render, renderPdf, renderImage
    H-->>F: HTML, text, PDF, PNG, SVG, outlines
    alt default scenario
      N->>H: renderInEmailClients(email, dark true)
      H-->>F: 22 previews
    else other scenarios
      Note over N,H: email still checked against 11 clients
    end
  end
```

Only the default flight writes the 22 previews, which are about 700 KB each because each one embeds the client models. Every flight's email is still checked against all 11 clients through the `emailClients()` plugin.

### An agent writes a gate change

```mermaid
sequenceDiagram
  autonumber
  participant A as Agent
  participant T as GateDispatch
  participant R as render()
  A->>T: describe()
  T-->>A: fields, limits, allowed components, rules
  A->>T: check(values)
  alt values within the rules
    T-->>A: valid, 0 errors, 0 warnings
    A->>R: render the email
  else an Image in the slot
    T-->>A: template/slot-element
  else a link to another domain
    T-->>A: template/link-domain
  else a gate longer than 8 characters
    T-->>A: template/value
  else link text "click here"
    T-->>A: email/lint-link-text
  else a second button
    T-->>A: template/slot-count
  end
```

[`src/agent-demo.tsx`](src/agent-demo.tsx) runs exactly these six cases for the gate-change template. The accepted fill is a gate change for XH 22 (A62 → A54), the same flight as the second scenario. The off-domain case is written as a prompt-injected agent linking passengers to a look-alike rebooking site. It then runs four more against `helvetia.DisruptionDispatch`: a delay notice for the same flight is accepted, and three fills only that template's stricter fields catch are rejected with `template/value`: a status outside the choice (DIVERTED), a time written as "around half eleven", and another airline's flight number.

### Email-client QA

```mermaid
sequenceDiagram
  autonumber
  participant Q as email-qa.ts
  participant C as Chrome
  participant P as Preview file
  loop 22 previews
    Q->>C: open preview
    C->>P: run the client model
    P-->>C: data-email-client-ready
    Q->>C: read findings JSON
    C-->>Q: removed, missing, diagnostics
  end
  Q->>Q: write REPORT.md and the grid image
  Note over Q: fails on any diagnostic, such as dark-mode contrast, Gmail clipping or extra Outlook lines
```

The previews for webmail on a Mac draw with the fonts installed on the Mac that opens them. Where Archivo, Inter or JetBrains Mono isn't installed, the preview reports the font missing and falls back to the email's own font stack, as a reader's Mac would. The report records this as a note, not a failure.

### Add a flight

```mermaid
flowchart LR
  subgraph Write["Write the record"]
    direction LR
    S1["Copy a file in<br/>src/scenarios"] --> S2["Set booking, gate<br/>and waypoints"] --> S3["Write the story<br/>block"]
  end
  subgraph Run["Run the checks"]
    direction LR
    R1["List it in<br/>scenarios/index.ts"] --> R2["npm run build"] --> R3["npm run check"]
  end
  Write --> Run
```

The type in [`src/scenarios/types.ts`](src/scenarios/types.ts) tells you every field a flight needs.

**One real example, end to end.** Scanning the Aztec code in `out/boarding-route-card.png` returns this 132-character string, which `npm run verify-barcodes` also checks:

```text
M1VANCE/ELENA DR      EHK9X4M ZRHHNDXH 0160 324C004A0014 148>6180WW6322BXH 04788492010012A478249108472100XH XH 229048190412     2PCY
```

Reading it with the standard: `M1` one leg, the passenger's name in 20 characters, `E` for e-ticket, booking reference `HK9X4M`, `ZRH` to `HND` on `XH 0160`, day 324 of the year (20 November), class `C`, seat `004A`, check-in sequence 14, status 1, then `48` hexadecimal (72 characters) of conditional data: issued on day 322 of 2026, bag tag `0478849201`, ticket `2491084721`, two pieces of baggage allowance and fast track.

## Safety

AeroPass sends nothing and spends nothing, so its safety model is about what an agent can put in front of passengers, and about not overclaiming.

- **An agent can't break the brand.** The masthead, banner, footer, spacing and styles are fixed in `render()`. The advisory slot takes `Heading`, `Text`, `Button` and `Link` (`template/slot-element` for anything else), with at most one heading and exactly one button (`template/slot-count`), so every notice has one thing to do next.
- **An agent can't redirect passengers.** Every link must be on `aeropass.helvetia.example` or `*.helvetia.example` (`rules.links.domains`); anything else fails with `template/link-domain`.
- **Hard limits on fields.** The gate fields take at most 8 characters, the flight number 12, the preview line 140, and the preview is required. The delay and cancellation template goes further: `status` is a `prop.choice` (DELAYED or CANCELLED), times must match `^[0-2][0-9]:[0-5][0-9] [A-Z]{3,4}$`, the flight number must match `^XH [0-9]{1,4}$`, and the delay is a number from 5 to 720.
- **One design, shared.** Both templates render through [`src/brand-chrome.tsx`](src/brand-chrome.tsx), which also holds the shared rules (`BRAND_RULES`) and the advisory slot's limits, so a fix there reaches every notice an agent can send.
- **Accessibility is enforced, not hoped for.** The template requires `lang`, preview text and descriptive link text. Its lint check found that white text on safety orange `#FF4400` is only 3.45:1 contrast, so buttons now use ink text (5.4:1) and footer links use `#C23400` (4.9:1 on the paper background).
- **The build is offline.** No API keys and no network calls; the fonts are bundled, and `verify-barcodes` loads its decoder from `node_modules`. Only `email-qa` (which loads the clients' fonts from jsDelivr) and `screenshots` need a browser.
- **Checks that fail loudly.** `npm run check`, `npm run email-qa`, `npm run agent-demo` and `npm run verify-barcodes` each exit non-zero when something is wrong. See the test status under [Run it locally](#run-it-locally).

## What's real and what's simulated

| Real | Simulated or illustrative |
| --- | --- |
| Every output is rendered by Hyper Elements 0.5.2 and validated with 0 errors and 0 warnings | **The airline, people, bookings, tickets and fares are invented.** Helvetia Airlines and its codes `XH`, `HLV` and `478` are fictional |
| The BCBP string's layout and length fields follow the IATA standard, version 6 | Winds and true airspeeds are made up for each leg, not a forecast |
| The Aztec barcode is a real, decodable symbol (checked with ZXing, a separate decoder) | CO₂ uses illustrative factors (0.072 kg per seat-km × a cabin factor), not an ICAO (International Civil Aviation Organization) calculator |
| Airport coordinates, time zones and flight information regions are real | Some waypoint names (BAREN, NOVYA, TIKSI, COMET, LIZRD, BALIX) are invented; the oceanic fixes such as `52N30W` follow the North Atlantic naming style |
| Distances, bearings, crossing times, block times, totals and day offsets are computed | The 22 email previews are simulations by Hyper Elements' measured client models, not sends to real inboxes |
| The agent demo runs the real `check()` on real values | The "agent" is a script that submits fixed values; no AI model is called |

## Tech stack

TypeScript 5.9 on Node.js (tested on 26.5), React 18.3, `@hyper-elements/react` 0.5.2 (with its `/template`, `/pdf` and `/image` entry points), `@hyper-elements/email-clients` 0.5.3 with `@hyper-elements/email-client-models` 1.12.5, `@hyper-elements/lint` 0.1.11, `@react-pdf/renderer` 4.9, satori 0.33 and `@resvg/resvg-js` 2.6 (Hyper Elements' PDF and image peers), bwip-js 4.11 (Aztec encoding), ImageMagick 7 (joins the demo GIF's frames; only for `demo-gif`), zxing-wasm 3.1 (decoding, dev only), Playwright 1.65 with Google Chrome (QA and screenshots), tsx 4.23.

## Run it locally

Prerequisites: **Node.js 20 or newer**. Google Chrome only for `email-qa` and `screenshots`.

There are no environment variables and no keys. The flights are chosen in code ([`src/scenarios/index.ts`](src/scenarios/index.ts)).

```bash
npm install
npm run build             # render both flights into out/ and out/scenarios/zrh-jfk/, and the gallery index.html
npm run check             # validate every output of both flights and both templates' check()
npm run agent-demo        # 2 accepted fills, 8 rejected, across both templates
npm run verify-barcodes   # decode the barcode in 5 rendered images
npm run email-qa          # open the 22 previews in Chrome (needs a network for the clients' fonts)
npm run screenshots       # regenerate docs/screenshots/ and docs/social-preview.png (needs Chrome)
npm run demo-gif          # record docs/demo.gif (needs Chrome and ImageMagick)
```

> **Test status, 2026-11-29 (UTC), on Node.js 26.5.0 and 20.20.2:**
> `npm run check`: `=== SUMMARY: 0 errors, 0 warnings ===`
> `npm run agent-demo`: `=== AGENT DEMO: all guardrails held ===`
> `npm run verify-barcodes`: `=== BARCODES: 5/5 decode to the expected BCBP string ===`
> `npm run email-qa`: `=== EMAIL QA: 22 previews, 0 issues ===`
> On the same Node.js version (26.5.0), a fresh `npm ci` and `npm run build` reproduce the committed `out/` byte for byte. On Node.js 20 the two PDFs differ only in compression: identical text and pixels.

## Using it for real

The only deployment is the static gallery on GitHub Pages, which serves the committed files as they are; there is no server. To use AeroPass for a real airline:

1. **Replace the data.** Write a scenario per flight from your operations system, or generate the record at send time.
2. **Send the email** produced by `render()` (`out/gate-change-email.html` and its `.txt`) through your email service. A preview file isn't an email.
3. **Host the page** (`flight-telemetry-page.html`) as static HTML, and attach or link the PDF.
4. **Hand the templates to your agent.** Give it `GateDispatch.describe()` (and `DisruptionDispatch.describe()`) ([example output](out/agent-demo/template-description.json)) and render only what `check()` accepts. Change `rules.links.domains` to your own domains.

## Repository map

```text
AeroPass/
├── assets/fonts/              Archivo, Inter and JetBrains Mono (WOFF) for the PDF and PNG
├── index.html                 the gallery page GitHub Pages serves (written by npm run build)
├── docs/demo.gif               the 20-second tour (npm run demo-gif)
├── docs/social-preview.png    the share card at 1280×640 for GitHub's social preview
├── docs/screenshots/          README images, gallery thumbnails, the email-client grid
│   ├── email-clients/         one PNG per client preview
│   └── zrh-jfk/               the second flight's screenshots
├── out/                       everything the scripts generate, committed
│   ├── email-clients/         22 previews and REPORT.md
│   ├── scenarios/zrh-jfk/     the second flight's email, page, PDF and card
│   ├── delay-dispatch.html    the delay notice (helvetia.DisruptionDispatch)
│   ├── cancellation-dispatch.html  the cancellation notice, same template
│   └── agent-demo/            REPORT.md, describe() output, the accepted emails
└── src/
    ├── scenarios/
    │   ├── types.ts           the Scenario type and the fictional airline
    │   ├── zrh-hnd.ts         XH 160 Zurich to Tokyo Haneda, polar route
    │   ├── zrh-jfk.ts         XH 22 Zurich to New York JFK, North Atlantic
    │   └── index.ts           the list of flights and the default
    ├── data.ts                all computation and the active flight
    ├── theme.ts               defineTheme(): colours, fonts, buttons, cards
    ├── components.tsx         masthead, gate banner, route map, Aztec barcode, email tables
    ├── email.tsx              <Email>: the 600px gate-change email
    ├── page.tsx               <Page>: the 1140px flight page
    ├── document.tsx           <Document>: the 2-page A4 PDF
    ├── canvas.tsx             <Canvas>: the 1200×630 card
    ├── brand-chrome.tsx       the masthead, banner, slot rules and template rules both templates share
    ├── template.tsx           template(): helvetia.GateDispatch
    ├── template-disruption.tsx  template(): helvetia.DisruptionDispatch, delays and cancellations
    ├── gallery.tsx            <Page>: the index.html gallery for GitHub Pages
    ├── render.tsx             the build, for every flight
    ├── check.tsx              validate() everything, plus the template's check()
    ├── agent-demo.tsx         the agent demo
    ├── email-qa.ts            opens the 22 previews and writes the report
    ├── verify-barcodes.ts     decodes the barcodes with ZXing
    ├── screenshots.ts         README images, gallery thumbnails and the social preview
    └── demo-gif.ts            records docs/demo.gif
```

## Brand safety

Helvetia Airlines is invented. It uses codes chosen for this demo (`XH`, `HLV`, ticket prefix `478`), invented aircraft registrations (`HB-JXP`, `HB-JXQ`), an invented alliance (Summit Alliance) and invented loyalty tiers. No real airline's name, codes, callsign, loyalty program or branding is used. Links point to `.example` domains, which can't resolve. Real airports, time zones and flight information regions appear only as geography.

## Pre-existing work and credits

- **Hyper Elements** packages by Unlayer: `@hyper-elements/react`, `@hyper-elements/email-clients`, `@hyper-elements/email-client-models` and `@hyper-elements/lint`, installed from npm.
- **bwip-js** (MIT) encodes the Aztec barcode. **zxing-wasm** (MIT) decodes it in `verify-barcodes`.
- **Fonts:** Archivo, Inter and JetBrains Mono, all under the SIL Open Font License, bundled in `assets/fonts/`.
- **Standards:** the IATA BCBP layout (Resolution 792) and the North Atlantic Track naming style.
- All AeroPass code was written for this challenge. The first commit is dated 2026-11-19.

## License

[MIT](LICENSE)

---

AeroPass is a demo. Helvetia Airlines, its flights, passengers, bookings, fares and winds are fictional, and the CO₂ figures are illustrative. Don't use its outputs for real travel.
