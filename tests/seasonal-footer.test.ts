import assert from "node:assert/strict";
import test from "node:test";
import { seasonStatus, untilNextMidnight } from "../src/cms/seasonalFooter.ts";

test("December starts the dashboard shortcut in Cotonou before the public decorations", () => {
  const before = seasonStatus("early-2026", new Date("2026-11-30T22:59:59.999Z"));
  assert.equal(before.showShortcut, false);
  assert.equal(before.active, false);
  assert.equal(before.earlyOption, null);
  const december = seasonStatus(undefined, new Date("2026-11-30T23:00:00Z"));
  assert.equal(december.showShortcut, true);
  assert.equal(december.active, false);
  assert.equal(december.earlyOption, "early-2026");
});

test("the automatic mode starts at midnight in Cotonou and includes New Year's Day", () => {
  assert.equal(seasonStatus(undefined, new Date("2026-12-14T22:59:59.999Z")).active, false);
  assert.equal(seasonStatus("auto", new Date("2026-12-14T23:00:00Z")).active, true);
  assert.equal(seasonStatus(undefined, new Date("2026-12-25T00:00:00Z")).active, true);
  assert.equal(seasonStatus("standard", new Date("2026-12-25T00:00:00Z")).active, false);
  assert.equal(seasonStatus("auto", new Date("2027-01-01T22:59:59.999Z")).active, true);
  assert.equal(seasonStatus("auto", new Date("2027-01-01T23:00:00Z")).active, false);
});

test("starting Christmas early applies only to the selected season, even without a new publication", () => {
  const mode = "early-2026";
  assert.equal(seasonStatus(mode, new Date("2026-12-01T00:00:00Z")).active, true);
  assert.equal(seasonStatus(mode, new Date("2026-12-14T23:00:00Z")).active, true);
  const january = seasonStatus(mode, new Date("2027-01-01T22:59:59.999Z"));
  assert(january.active && january.showShortcut);
  const after = seasonStatus(mode, new Date("2027-01-01T23:00:00Z"));
  assert(!after.active && !after.showShortcut);
  assert.equal(after.selected, "auto");
  assert.equal(seasonStatus("christmas", new Date("2027-07-01")).active, false);
  const nextYear = seasonStatus(mode, new Date("2027-12-05"));
  assert.equal(nextYear.selected, "auto");
  assert.equal(nextYear.earlyOption, "early-2027");
  assert.equal(nextYear.active, false);
  assert.equal(seasonStatus(mode, new Date("2027-12-15")).active, true);
});
test("an open tab can switch at midnight in Cotonou, regardless of visitor time zone", () => {
  assert.equal(untilNextMidnight(new Date("2026-12-14T22:59:59.999Z")), 1);
  assert.equal(untilNextMidnight(new Date("2026-12-14T23:00:00Z")), 86_400_000);
  assert.equal(untilNextMidnight(new Date("2027-01-01T22:30:00Z")), 1_800_000);
});
