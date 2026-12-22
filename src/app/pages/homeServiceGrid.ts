/** Keep pairs, folding a lone final card into the preceding row. */
export function serviceRows(count: number) {
  const rows: number[][] = [];
  for (let first = 0; first < count;) {
    const size = count - first === 3 ? 3 : Math.min(2, count - first);
    rows.push(Array.from({ length: size }, (_, offset) => first + offset));
    first += size;
  }
  return rows;
}

export function serviceBentoRowSpans(row: readonly number[], baseSpans: number[], focusedIndex: number | null) {
  if (focusedIndex === null || !row.includes(focusedIndex)) {
    return row.map(index => baseSpans[index] ?? 4);
  }
  // Keep neighbouring titles readable, even at the desktop breakpoint.
  const expanded = row.length === 3 ? 5 : 8;
  const compact = row.length === 3 ? 3.5 : 4;
  return row.map(index => index === focusedIndex ? expanded : compact);
}
