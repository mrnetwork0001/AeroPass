/**
 * AeroPass Brand Template (`helvetia.DisruptionDispatch`): a delay or cancellation notice.
 *
 * The second message type an agent can send, through the same brand design as the gate-change
 * template (src/brand-chrome.tsx). Its typed fields carry stricter guardrails:
 * `status` is a choice of DELAYED or CANCELLED, times must match "HH:MM ZONE", the flight number
 * must be one of the airline's own (`XH` and digits), and the delay is a number of minutes from 5 to
 * 720. The advisory slot has the same rules as the gate-change template: Heading, Text, Button and
 * Link, at most one heading and exactly one button.
 */
import React from "react";
import { Button, Heading, Span, Text, prop } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { BRAND_RULES, BrandEmail, TIME_PATTERN, advisorySlot } from "./brand-chrome";

export default template({
  id: "helvetia.DisruptionDispatch",
  version: "1.0.0",
  label: "Helvetia Airlines Delay or Cancellation Notice",
  guidance:
    "Operational notice when a departure is delayed or cancelled. Say what changed, why in one line, and the one thing the passenger should do next.",
  root: "Email",
  fields: {
    preview: prop.text({
      label: "Inbox preview text",
      required: true,
      maxLength: 140,
      guidance: "The flight, what happened and the new time or the rebooking step.",
    }),
    flightNumber: prop.text({
      label: "Flight number",
      required: true,
      maxLength: 8,
      pattern: "^XH [0-9]{1,4}$",
      guidance: "One of Helvetia's own flights, such as XH 22.",
    }),
    routeLabel: prop.text({ label: "Route IATA pair", required: true, maxLength: 32 }),
    status: prop.choice(["DELAYED", "CANCELLED"] as const, { label: "What happened", required: true }),
    scheduledDeparture: prop.text({
      label: "Scheduled departure",
      required: true,
      pattern: TIME_PATTERN,
      guidance: "Local time with its zone, such as 10:45 CET.",
    }),
    newDeparture: prop.text({
      label: "New departure (delays only)",
      pattern: TIME_PATTERN,
      guidance: "Local time with its zone. Leave it out for a cancellation.",
    }),
    delayMinutes: prop.number({ label: "Delay in minutes (delays only)", min: 5, max: 720 }),
    advisorySlot: advisorySlot(
      "What to do next",
      "One short advisory: an optional heading, what the passenger should know, and a single primary CTA button (rebook, refund or updated boarding pass)."
    ),
  },
  rules: BRAND_RULES,
  example: {
    preview: "DELAYED: XH 22 (ZRH -> JFK) now departs at 11:30 CET, 45 minutes late. Boarding moves to 10:50 CET at Gate A54.",
    flightNumber: "XH 22",
    routeLabel: "ZRH → JFK",
    status: "DELAYED",
    scheduledDeparture: "10:45 CET",
    newDeparture: "11:30 CET",
    delayMinutes: 45,
    advisorySlot: (
      <>
        <Heading level={2}>Your new boarding time is 10:50 CET</Heading>
        <Text>
          The inbound aircraft is late from Lisbon. Gate A54 stays the same, your seat 22K is unchanged, and the
          Alpine Summit Lounge on Dock A stays open for you until boarding.
        </Text>
        <Button href="https://aeropass.helvetia.example/passes/QT7R2C/wallet">Open your updated boarding pass</Button>
      </>
    ),
  },
  render(v) {
    const cancelled = v.status === "CANCELLED";
    return (
      <BrandEmail
        preview={v.preview}
        flightNumber={v.flightNumber}
        routeLabel={v.routeLabel}
        dispatchName={cancelled ? "CANCELLATION" : "DELAY"}
        bannerKicker={cancelled ? "FLIGHT CANCELLED · REBOOKING OPEN" : "DEPARTURE DELAYED · SAME GATE"}
        bannerHeadline={
          cancelled ? (
            <>{v.flightNumber} IS CANCELLED</>
          ) : (
            <>
              <Span style={{ textDecoration: "line-through" }}>{v.scheduledDeparture}</Span> →{" "}
              {v.newDeparture ?? "NEW TIME TO FOLLOW"}
            </>
          )
        }
        boxLabel={cancelled ? "WAS DUE TO LEAVE" : "DELAY"}
        boxValue={cancelled ? v.scheduledDeparture : v.delayMinutes ? `+${v.delayMinutes} MIN` : "TO FOLLOW"}
        advisory={v.advisorySlot}
      />
    );
  },
});

/** A cancellation filled into the same template: rendered by the build next to the delay example. */
export const CANCELLATION_EXAMPLE = {
  preview: "CANCELLED: XH 22 (ZRH -> JFK) on 20 Nov is cancelled. You are rebooked on XH 24 at 13:10 CET; change it free online.",
  flightNumber: "XH 22",
  routeLabel: "ZRH → JFK",
  status: "CANCELLED" as const,
  scheduledDeparture: "10:45 CET",
  advisorySlot: (
    <>
      <Heading level={2}>You are rebooked on XH 24 at 13:10 CET</Heading>
      <Text>
        A technical fault grounded the aircraft. Your new boarding pass for XH 24 (Gate A58, seat 24K) is ready, and
        you can choose another flight or a refund at no cost.
      </Text>
      <Button href="https://aeropass.helvetia.example/rebook/QT7R2C">Review your rebooking</Button>
    </>
  ),
};
