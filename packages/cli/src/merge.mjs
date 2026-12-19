/**
 * Line-based diffs and three-way merges, for "blox diff" and "blox update". No file access.
 *
 * A three-way merge takes the version a project started from (base), the project's file (ours)
 * and the registry's latest (theirs). Lines only one side changed are taken from that side;
 * where both changed the same lines differently, both are kept between conflict markers.
 */

export const CONFLICT_START = "<<<<<<< your version";
export const CONFLICT_SEPARATOR = "=======";
export const CONFLICT_END = ">>>>>>> Blox UI";

/** Text as lines. A trailing newline does not make an extra empty line. */
export function toLines(text) {
  const normalized = text.replace(/\r\n/g, "\n");
  if (normalized === "") return [];
  const lines = normalized.split("\n");
  if (lines.at(-1) === "") lines.pop();
  return lines;
}

const fromLines = (lines) => (lines.length ? `${lines.join("\n")}\n` : "");

/**
 * For each line of `a`, the index of the same line in `b`, or -1, following a longest common
 * subsequence. Matches always increase, so they can be walked in order.
 */
export function matchLines(a, b) {
  const matches = new Array(a.length).fill(-1);
  // Equal lines at either end match without any search.
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) {
    matches[start] = start;
    start += 1;
  }
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA -= 1;
    endB -= 1;
    matches[endA] = endB;
  }

  // Longest common subsequence of what is left, built from the end.
  const rows = endA - start;
  const cols = endB - start;
  if (rows === 0 || cols === 0) return matches;
  const width = cols + 1;
  const table = new Uint32Array((rows + 1) * width);
  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      table[i * width + j] =
        a[start + i] === b[start + j]
          ? table[(i + 1) * width + j + 1] + 1
          : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    }
  }
  let i = 0;
  let j = 0;
  while (i < rows && j < cols) {
    if (a[start + i] === b[start + j]) {
      matches[start + i] = start + j;
      i += 1;
      j += 1;
    } else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) i += 1;
    else j += 1;
  }
  return matches;
}

/** How many lines differ between two texts: lines removed plus lines added. */
export function distance(a, b) {
  const linesA = toLines(a);
  const linesB = toLines(b);
  const common = matchLines(linesA, linesB).filter((match) => match !== -1).length;
  return linesA.length - common + (linesB.length - common);
}

/**
 * The version a file most likely started from: the one closest to it, preferring the newest
 * on a tie. Versions are oldest first.
 */
export function closestVersion(text, versions) {
  let best = null;
  let bestDistance = Infinity;
  for (let index = versions.length - 1; index >= 0; index -= 1) {
    const candidate = distance(text, versions[index]);
    if (candidate < bestDistance) {
      best = versions[index];
      bestDistance = candidate;
      if (candidate === 0) break;
    }
  }
  return best;
}

const sameLines = (a, b) => a.length === b.length && a.every((line, index) => line === b[index]);

/** Merges ours and theirs, both changed from base. Returns the text and how many conflicts it has. */
export function mergeThreeWay(base, ours, theirs) {
  const o = toLines(base);
  const a = toLines(ours);
  const b = toLines(theirs);
  const toA = matchLines(o, a);
  const toB = matchLines(o, b);
  const out = [];
  let conflicts = 0;
  let io = 0;
  let ia = 0;
  let ib = 0;

  while (io < o.length || ia < a.length || ib < b.length) {
    // Lines all three share, in step.
    let stable = 0;
    while (io + stable < o.length && toA[io + stable] === ia + stable && toB[io + stable] === ib + stable) stable += 1;
    if (stable > 0) {
      out.push(...o.slice(io, io + stable));
      io += stable;
      ia += stable;
      ib += stable;
      continue;
    }

    // The next base line both sides still have ends the changed stretch.
    let next = io;
    while (next < o.length && (toA[next] === -1 || toB[next] === -1)) next += 1;
    const endA = next < o.length ? toA[next] : a.length;
    const endB = next < o.length ? toB[next] : b.length;
    const chunkO = o.slice(io, next);
    const chunkA = a.slice(ia, endA);
    const chunkB = b.slice(ib, endB);

    if (sameLines(chunkA, chunkO)) out.push(...chunkB);
    else if (sameLines(chunkB, chunkO) || sameLines(chunkA, chunkB)) out.push(...chunkA);
    else {
      conflicts += 1;
      out.push(CONFLICT_START, ...chunkA, CONFLICT_SEPARATOR, ...chunkB, CONFLICT_END);
    }
    io = next;
    ia = endA;
    ib = endB;
  }

  return { text: fromLines(out), conflicts };
}

/** A unified diff from `before` to `after`, with `context` unchanged lines around each change. */
export function unifiedDiff(before, after, { from = "a", to = "b", context = 3 } = {}) {
  const a = toLines(before);
  const b = toLines(after);
  const matches = matchLines(a, b);

  // Every line as kept, removed or added, in order.
  const ops = [];
  let j = 0;
  for (let i = 0; i < a.length; i += 1) {
    if (matches[i] === -1) {
      ops.push({ type: "-", line: a[i], a: i, b: j });
      continue;
    }
    while (j < matches[i]) {
      ops.push({ type: "+", line: b[j], a: i, b: j });
      j += 1;
    }
    ops.push({ type: " ", line: a[i], a: i, b: j });
    j += 1;
  }
  while (j < b.length) {
    ops.push({ type: "+", line: b[j], a: a.length, b: j });
    j += 1;
  }

  const changed = ops.map((op, index) => (op.type === " " ? -1 : index)).filter((index) => index !== -1);
  if (changed.length === 0) return "";

  // Groups changes whose context would touch into one hunk.
  const hunks = [];
  for (const index of changed) {
    const last = hunks.at(-1);
    if (last && index - last.end <= context * 2 + 1) last.end = index;
    else hunks.push({ start: index, end: index });
  }

  const lines = [`--- ${from}`, `+++ ${to}`];
  for (const hunk of hunks) {
    const first = Math.max(0, hunk.start - context);
    const lastIndex = Math.min(ops.length - 1, hunk.end + context);
    const slice = ops.slice(first, lastIndex + 1);
    const countA = slice.filter((op) => op.type !== "+").length;
    const countB = slice.filter((op) => op.type !== "-").length;
    const startA = countA ? slice.find((op) => op.type !== "+").a + 1 : slice[0].a;
    const startB = countB ? slice.find((op) => op.type !== "-").b + 1 : slice[0].b;
    lines.push(`@@ -${startA},${countA} +${startB},${countB} @@`);
    for (const op of slice) lines.push(`${op.type}${op.line}`);
  }
  return `${lines.join("\n")}\n`;
}
