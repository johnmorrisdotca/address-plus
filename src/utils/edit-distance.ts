// One row of the table, kept between calls: names and address parts are short, so it rarely has to grow.
let row = new Uint32Array(64);

// The number of single-character edits (insert, delete, replace) that turn one string into the other. With a
// limit it answers `limit + 1` as soon as the distance must be above the limit, which is what makes checking one
// misspelt name against a long list cheap: most names are given up on after a few characters.
function editDistance(first: string, second: string, limit = Number.POSITIVE_INFINITY): number {
  if (first === second) return 0;

  let a = first;
  let b = second;
  if (a.length > b.length) {
    a = second;
    b = first;
  }
  let aLength = a.length;
  let bLength = b.length;
  if (bLength - aLength > limit) return limit + 1;

  // A shared end and a shared start change nothing, so only the middle is compared.
  while (aLength > 0 && a.charCodeAt(aLength - 1) === b.charCodeAt(bLength - 1)) {
    aLength--;
    bLength--;
  }
  let start = 0;
  while (start < aLength && a.charCodeAt(start) === b.charCodeAt(start)) start++;
  aLength -= start;
  bLength -= start;
  if (aLength === 0) return bLength;

  // Only cells within `band` of the diagonal can hold an answer inside the limit; the rest count as too far.
  const band = limit < bLength ? limit : bLength;
  const tooFar = band + 1;
  if (row.length <= aLength) row = new Uint32Array(aLength * 2);
  for (let column = 0; column <= aLength; column++) row[column] = column;

  for (let line = 1; line <= bLength; line++) {
    const code = b.charCodeAt(start + line - 1);
    const from = line > band ? line - band : 1;
    const to = line + band < aLength ? line + band : aLength;
    let diagonal = row[from - 1];
    let left = from === 1 ? line : tooFar;
    row[from - 1] = left;
    let lowest = left;
    for (let column = from; column <= to; column++) {
      const above = column === line + band ? tooFar : row[column];
      let cell = diagonal;
      if (a.charCodeAt(start + column - 1) !== code) {
        if (left < cell) cell = left;
        if (above < cell) cell = above;
        cell++;
      }
      diagonal = above;
      row[column] = cell;
      left = cell;
      if (cell < lowest) lowest = cell;
    }
    if (lowest > band) return limit + 1;
  }

  return row[aLength] > band ? limit + 1 : row[aLength];
}

export { editDistance };
