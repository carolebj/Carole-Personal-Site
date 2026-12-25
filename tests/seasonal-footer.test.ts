import assert from "node:assert/strict";
import test from "node:test";
import { isChristmas, untilNextMidnight } from "../src/cms/seasonalFooter.ts";

test("the seasonal footer uses Cotonou dates, including New Year's Day", () => {
  assert.equal(isChristmas(undefined, new Date("2026-12-14T22:59:59Z")), false);
  assert.equal(isChristmas("auto", new Date("2026-12-14T23:00:00Z")), true);
  assert.equal(isChristmas(undefined, new Date("2026-12-25T00:00:00Z")), true);
  assert.equal(isChristmas("auto", new Date("2027-01-01T22:59:59Z")), true);
  assert.equal(isChristmas("auto", new Date("2027-01-01T23:00:00Z")), false);
});

test("an explicit editorial choice takes precedence over the calendar", () => {
  assert.equal(isChristmas("standard", new Date("2026-12-24")), false);
  assert.equal(isChristmas("christmas", new Date("2026-07-01")), true);
});

test("an open tab can switch at midnight in Cotonou, regardless of visitor time zone", () => {
  assert.equal(untilNextMidnight(new Date("2026-12-14T22:59:59.999Z")), 1);
  assert.equal(untilNextMidnight(new Date("2026-12-14T23:00:00Z")), 86_400_000);
  assert.equal(untilNextMidnight(new Date("2027-01-01T22:30:00Z")), 1_800_000);
});
