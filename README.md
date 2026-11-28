# AeroPass

**A Hyper Elements template that turns one flight record into everything an airline sends when a gate changes: the passenger email, a live web page, a printable A4 boarding PDF and a share card.**

You give AeroPass one record: a booking, a gate change and the flight's waypoints. It computes the rest (distances, the time each waypoint is crossed, the jet stream's effect, the arrival time, CO₂, fares and a scannable boarding-pass barcode) and renders four formats from one theme. A locked brand template also lets an AI agent write the gate-change email without breaking the brand. Everything is measured by one result: **`npm run check` reports 0 errors and 0 warnings for every output of both flights.**

Built for the Hyper Elements Template Challenge (November 2026) · **Helvetia Airlines is fictional** · No live deployment (the challenge doesn't require one) · Code: [github.com/mrnetwork0001/AeroPass](https://github.com/mrnetwork0001/AeroPass)

**Judges, start here:** look at the image below, then open [`out/boarding-dossier.pdf`](out/boarding-dossier.pdf) and point your phone's barcode scanner at its Aztec code. Then read the two generated reports: [22 email-client previews, 0 issues](out/email-clients/REPORT.md) and the [agent demo](out/agent-demo/REPORT.md). Everything in `out/` is committed, so you don't need to install anything.

![AeroPass: one flight record to email, web page, A4 PDF and share card](docs/screenshots/hero-composite.png)

---
