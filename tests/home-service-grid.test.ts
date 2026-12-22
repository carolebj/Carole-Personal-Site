import assert from "node:assert/strict";
import test from "node:test";
import { serviceBentoRowSpans, serviceRows } from "../src/app/pages/homeServiceGrid.ts";

test("Home shows every published service once and avoids orphan rows", () => {
  for (let count = 0; count <= 12; count++) {
    const rows = serviceRows(count);
    assert.deepEqual(rows.flat(), Array.from({ length: count }, (_, index) => index));
    assert.ok(rows.every(row => row.length <= 3 && (count === 1 || row.length >= 2)));
  }
  assert.deepEqual(serviceRows(5), [[0, 1], [2, 3, 4]]);
  assert.deepEqual(serviceRows(4), [[0, 1], [2, 3]]);
});

test("Hover expands the focused card without changing another row", () => {
  const [first, last] = serviceRows(5);
  const basis = [6, 6, 4, 4, 4];
  assert.deepEqual(serviceBentoRowSpans(first, basis, 4), [6, 6]);
  assert.deepEqual(serviceBentoRowSpans(last, basis, 4), [3.5, 3.5, 5]);
  assert.deepEqual(serviceBentoRowSpans(last, basis, 0), [4, 4, 4]);
});
