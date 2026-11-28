/**
 * The scenarios AeroPass renders. Each is one raw record; add a file here to add a flight.
 * The first is the default and renders into out/; the others render into out/scenarios/<id>/.
 */
import type { Scenario } from "./types";
import { ZRH_HND } from "./zrh-hnd";
import { ZRH_JFK } from "./zrh-jfk";

export const SCENARIOS = {
  "zrh-hnd": ZRH_HND,
  "zrh-jfk": ZRH_JFK,
} satisfies Record<string, Scenario>;

export type ScenarioId = keyof typeof SCENARIOS;

export const DEFAULT_SCENARIO_ID: ScenarioId = "zrh-hnd";

export const SCENARIO_IDS = Object.keys(SCENARIOS) as ScenarioId[];
