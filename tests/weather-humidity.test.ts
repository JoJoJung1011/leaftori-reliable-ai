import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeOutdoorHumidity } from "../src/services/weatherHumidity";
const now = Date.parse("2026-11-20T12:00:00Z");
const row = (hours: number, duration: string, value: unknown) => ({
  validTime: `${new Date(now + hours * 3_600_000).toISOString()}/${duration}`,
  value,
});
const data = (values: unknown[], uom = "wmoUnit:percent") => ({
  properties: { relativeHumidity: { uom, values } },
});
test("NWS humidity clips to the next 24 hours and weights merged intervals by duration", () => {
  assert.deepEqual(
    summarizeOutdoorHumidity(
      data([
        row(24, "P1D", 100),
        row(6, "PT18H", 80),
        row(-2, "PT8H", 20),
        row(-24, "PT1H", 0),
      ]),
      now,
    ),
    { low: 20, high: 80, average: 65 },
  );
  assert.deepEqual(summarizeOutdoorHumidity(data([row(-24, "P2D", 55)]), now), {
    low: 55,
    high: 55,
    average: 55,
  });
});
test("stale, incomplete, invalid or conflicting grid humidity cannot become a next-day forecast", () => {
  for (const values of [
    [row(-24, "PT6H", 50)],
    [row(24, "PT6H", 50)],
    [row(0, "PT12H", 50)],
    [row(0, "PT12H", 50), row(12, "PT12H", null)],
    [row(0, "PT13H", 50), row(12, "PT12H", 80)],
    [row(0, "P1D", 101)],
    [row(0, "P1D", -1)],
    [row(0, "P1D", "50")],
    [row(0, "P", 50)],
    [row(0, "PT0H", 50)],
    [row(0, "P1M", 50)],
    [{ validTime: "not-a-date/P1D", value: 50 }],
  ])
    assert.equal(summarizeOutdoorHumidity(data(values), now), undefined);
  assert.equal(
    summarizeOutdoorHumidity(data([row(0, "P1D", 50)], "wmoUnit:degC"), now),
    undefined,
  );
  assert.equal(summarizeOutdoorHumidity(null, now), undefined);
});
