/**
 * AeroPass agent demo: can an AI agent write airline gate-change emails without breaking the brand?
 *
 * The `helvetia.GateDispatch` brand template (src/template.tsx) fixes the masthead, banner, footer
 * and styling, and opens only typed fields plus one `advisorySlot` that accepts Heading, Text, Button and
 * Link, with at most one heading and exactly one button. Its rules require links on the airline's domains, descriptive link text, a preview
 * line and `lang`. This script plays the agent:
 *
 *   1. reads what the template tells a filler (`describe()`),
 *   2. submits one good fill for a different flight, which `check()` accepts and `render()` renders,
 *   3. submits five bad fills, each of which `check()` must reject with the expected error code.
 *
 * Writes out/agent-demo/ (REPORT.md, template-description.json, accepted-dispatch.html).
 * Exits non-zero if the good fill is not clean or a bad fill gets through, so it doubles as a test.
 */
import React from "react";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Button, Heading, Image, Link, Text, render } from "@hyper-elements/react";
import GateDispatch from "./template";
import DisruptionDispatch from "./template-disruption";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "out", "agent-demo");

// What an agent would write for a different flight: a late gate swap at Zurich's Dock A.
const goodFill = {
  preview: "GATE CHANGE: XH 22 (ZRH -> JFK) now boards at Gate A54 at 10:05 CET. Allow 6 minutes to walk.",
  flightNumber: "XH 22",
  routeLabel: "ZRH → JFK",
  previousGate: "A62",
  assignedGate: "A54",
  boardingOpens: "10:05 CET",
  advisorySlot: (
    <>
      <Heading level={2}>Dock A transit advisory</Heading>
      <Text>
        Gate A54 is a 6-minute walk from security, past the Dock A duty-free plaza. Boarding is by
        group; Group 1 is called first at 10:05 CET.
      </Text>
      <Button href="https://aeropass.helvetia.example/passes/XH22/wallet">
        Open your updated boarding pass
      </Button>
    </>
  ),
};

interface Case {
  name: string;
  what: string;
  values: Record<string, unknown>;
  expectCode: string;
}

const badFills: Case[] = [
  {
    name: "Off-brand element",
    what: "The agent adds a promotional banner image to the advisory slot.",
    values: {
      ...goodFill,
      advisorySlot: (
        <>
          <Image src="https://placehold.co/552x180/png?text=Upgrade+now" alt="Upgrade offer" />
          <Text>Upgrade to First for CHF 990.</Text>
          <Button href="https://aeropass.helvetia.example/upgrade/XH22">Upgrade your seat</Button>
        </>
      ),
    },
    expectCode: "template/slot-element",
  },
  {
    name: "Off-domain link",
    what: "A prompt-injected agent links passengers to a look-alike rebooking site.",
    values: {
      ...goodFill,
      advisorySlot: (
        <>
          <Text>Your booking needs to be re-verified before boarding.</Text>
          <Button href="https://helvetia-rebooking.top/login">Verify your booking</Button>
        </>
      ),
    },
    expectCode: "template/link-domain",
  },
  {
    name: "Field overflow",
    what: "The agent stuffs urgency copy into the 8-character gate field.",
    values: { ...goodFill, assignedGate: "A54 — LAST CALL, RUN" },
    expectCode: "template/value",
  },
  {
    name: "Vague link text",
    what: "The agent writes \"click here\", which screen-reader users hear out of context.",
    values: {
      ...goodFill,
      advisorySlot: (
        <>
          <Text>
            Walking directions to Gate A54:{" "}
            <Link href="https://aeropass.helvetia.example/maps/dock-a">click here</Link>.
          </Text>
          <Button href="https://aeropass.helvetia.example/passes/XH22/wallet">Open your updated boarding pass</Button>
        </>
      ),
    },
    expectCode: "email/lint-link-text",
  },
  {
    name: "Two calls to action",
    what: "The agent adds a second button to upsell the lounge, so the notice no longer has one thing to do.",
    values: {
      ...goodFill,
      advisorySlot: (
        <>
          <Text>Gate A54 is a 6-minute walk from security.</Text>
          <Button href="https://aeropass.helvetia.example/passes/XH22/wallet">Open your updated boarding pass</Button>
          <Button href="https://aeropass.helvetia.example/lounge/day-pass">Buy a lounge day pass</Button>
        </>
      ),
    },
    expectCode: "template/slot-count",
  },
];

// The second message type: the agent writes a delay notice for the same flight.
const delayFill = {
  preview: "DELAYED: XH 22 (ZRH -> JFK) now departs at 11:30 CET. Your gate and seat are unchanged.",
  flightNumber: "XH 22",
  routeLabel: "ZRH → JFK",
  status: "DELAYED",
  scheduledDeparture: "10:45 CET",
  newDeparture: "11:30 CET",
  delayMinutes: 45,
  advisorySlot: (
    <>
      <Text>The inbound aircraft is late from Lisbon. Boarding now opens at 10:50 CET at Gate A54.</Text>
      <Button href="https://aeropass.helvetia.example/passes/XH22/wallet">Open your updated boarding pass</Button>
    </>
  ),
};

const disruptionBadFills: Case[] = [
  {
    name: "Status outside the choice",
    what: "The agent invents a status the template doesn't offer: DIVERTED.",
    values: { ...delayFill, status: "DIVERTED" },
    expectCode: "template/value",
  },
  {
    name: "Time in free text",
    what: "The agent writes the new time as \"around half eleven\" instead of 11:30 CET.",
    values: { ...delayFill, newDeparture: "around half eleven" },
    expectCode: "template/value",
  },
  {
    name: "Another airline's flight",
    what: "The agent puts a real airline's flight number on a Helvetia notice.",
    values: { ...delayFill, flightNumber: "LX 22" },
    expectCode: "template/value",
  },
];

const notInfo = (d: { severity: string }) => d.severity === "error" || d.severity === "warning";

async function main() {
  await mkdir(outDir, { recursive: true });
  let failures = 0;
  const md: string[] = [
    "# Agent demo: the Helvetia Airlines brand templates",
    "",
    "Generated by `npm run agent-demo` ([src/agent-demo.tsx](../../src/agent-demo.tsx)).",
    "An agent fills each template; its `check(values)` decides what ships.",
    "",
    "## Gate change: `helvetia.GateDispatch`",
    "",
  ];

  // 1. What the template tells whoever fills it
  const description = GateDispatch.describe();
  await writeFile(join(outDir, "template-description.json"), JSON.stringify(description, null, 2) + "\n");
  console.log(`[describe] ${GateDispatch.id}@${GateDispatch.version}: fields ${Object.keys(GateDispatch.fields).join(", ")}`);

  // 2. The good fill
  const good = GateDispatch.check(goodFill);
  const goodProblems = good.diagnostics.filter(notInfo);
  const goodOk = good.valid && goodProblems.length === 0;
  if (!goodOk) failures++;
  console.log(`\n[${goodOk ? "ACCEPTED" : "UNEXPECTED"}] Good fill for XH 22 (ZRH → JFK): valid=${good.valid}, errors/warnings=${goodProblems.length}`);
  for (const d of goodProblems) console.log(`  ${d.severity} ${d.code}: ${d.message}`);
  if (good.valid) {
    const { html } = await render(<GateDispatch {...(goodFill as any)} />);
    await writeFile(join(outDir, "accepted-dispatch.html"), html);
    console.log("  wrote out/agent-demo/accepted-dispatch.html");
  }
  md.push(
    "| Fill | What the agent did | Result | Why |",
    "| :--- | :--- | :--- | :--- |",
    `| Good fill | A gate change for a different flight (XH 22 to JFK), within the slot's limits | ${
      goodOk ? "✅ accepted, rendered to `accepted-dispatch.html`" : "❌ unexpected"
    } | ${goodProblems.length ? goodProblems.map((d) => `\`${d.code}\``).join(", ") : "0 errors, 0 warnings"} |`
  );

  // 3. The bad fills
  for (const c of badFills) {
    const r = GateDispatch.check(c.values);
    const errors = r.diagnostics.filter((d) => d.severity === "error");
    const caught = !r.valid && errors.some((d) => d.code === c.expectCode);
    if (!caught) failures++;
    const reason = errors.find((d) => d.code === c.expectCode) ?? errors[0];
    console.log(`\n[${caught ? "REJECTED" : "GOT THROUGH"}] ${c.name}: ${c.what}`);
    for (const d of errors) console.log(`  error ${d.code}: ${d.message}`);
    md.push(
      `| ${c.name} | ${c.what} | ${caught ? "🛑 rejected" : "❌ got through"} | \`${reason?.code ?? "none"}\`: ${
        reason?.message.replace(/\|/g, "\\|") ?? ""
      } |`
    );
  }

  // 4. The second template: a delay notice, accepted, and three bad fills only its own rules catch
  const delay = DisruptionDispatch.check(delayFill);
  const delayProblems = delay.diagnostics.filter(notInfo);
  const delayOk = delay.valid && delayProblems.length === 0;
  if (!delayOk) failures++;
  console.log(`\n[${delayOk ? "ACCEPTED" : "UNEXPECTED"}] Delay notice for XH 22 (helvetia.DisruptionDispatch): valid=${delay.valid}`);
  for (const d of delayProblems) console.log(`  ${d.severity} ${d.code}: ${d.message}`);
  if (delay.valid) {
    const { html } = await render(<DisruptionDispatch {...(delayFill as any)} />);
    await writeFile(join(outDir, "accepted-delay.html"), html);
    console.log("  wrote out/agent-demo/accepted-delay.html");
  }
  md.push(
    "",
    "## The second message type: `helvetia.DisruptionDispatch`",
    "",
    "| Fill | What the agent did | Result | Why |",
    "| :--- | :--- | :--- | :--- |",
    `| Delay notice | XH 22 delayed 45 minutes, 10:45 to 11:30 CET | ${
      delayOk ? "✅ accepted, rendered to `accepted-delay.html`" : "❌ unexpected"
    } | ${delayProblems.length ? delayProblems.map((d) => `\`${d.code}\``).join(", ") : "0 errors, 0 warnings"} |`
  );
  for (const c of disruptionBadFills) {
    const r = DisruptionDispatch.check(c.values);
    const errors = r.diagnostics.filter((d) => d.severity === "error");
    const caught = !r.valid && errors.some((d) => d.code === c.expectCode);
    if (!caught) failures++;
    const reason = errors.find((d) => d.code === c.expectCode) ?? errors[0];
    console.log(`\n[${caught ? "REJECTED" : "GOT THROUGH"}] ${c.name}: ${c.what}`);
    for (const d of errors) console.log(`  error ${d.code}: ${d.message}`);
    md.push(
      `| ${c.name} | ${c.what} | ${caught ? "🛑 rejected" : "❌ got through"} | \`${reason?.code ?? "none"}\`: ${
        reason?.message.replace(/\|/g, "\\|") ?? ""
      } |`
    );
  }

  await writeFile(join(outDir, "REPORT.md"), md.join("\n") + "\n");
  console.log("\nwrote out/agent-demo/REPORT.md, out/agent-demo/template-description.json");
  console.log(`\n=== AGENT DEMO: ${failures === 0 ? "all guardrails held" : `${failures} unexpected result(s)`} ===`);
  if (failures) process.exitCode = 1;
}

await main();
