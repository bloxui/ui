import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { closestVersion, distance, matchLines, mergeThreeWay, toLines, unifiedDiff } from "../src/merge.mjs";
import { checkFile } from "../src/cli.mjs";

const text = (...lines) => `${lines.join("\n")}\n`;

describe("matchLines", () => {
  test("matches the longest run of shared lines, in order", () => {
    assert.deepEqual(matchLines(["a", "b", "c", "d"], ["a", "x", "c", "d", "e"]), [0, -1, 2, 3]);
    assert.deepEqual(matchLines(["a", "b"], ["b", "a"]).filter((match) => match !== -1).length, 1);
    assert.deepEqual(matchLines([], ["a"]), []);
  });

  test("toLines ignores the final newline and Windows line endings", () => {
    assert.deepEqual(toLines("a\r\nb\r\n"), ["a", "b"]);
    assert.deepEqual(toLines(""), []);
  });
});

describe("mergeThreeWay", () => {
  const base = text("one", "two", "three", "four", "five", "six");

  test("takes changes from each side when they touch different lines", () => {
    const ours = text("one", "TWO", "three", "four", "five", "six");
    const theirs = text("one", "two", "three", "four", "FIVE", "six", "seven");
    assert.deepEqual(mergeThreeWay(base, ours, theirs), { text: text("one", "TWO", "three", "four", "FIVE", "six", "seven"), conflicts: 0 });
  });

  test("keeps lines one side removed removed", () => {
    const ours = text("one", "two", "three", "four", "five", "six", "mine");
    const theirs = text("one", "three", "four", "five", "six");
    assert.equal(mergeThreeWay(base, ours, theirs).text, text("one", "three", "four", "five", "six", "mine"));
  });

  test("the same change on both sides is not a conflict", () => {
    const both = text("one", "two", "THREE", "four", "five", "six");
    assert.deepEqual(mergeThreeWay(base, both, both), { text: both, conflicts: 0 });
  });

  test("different changes to the same lines keep both, between markers", () => {
    const ours = text("one", "two", "mine", "four", "five", "six");
    const theirs = text("one", "two", "yours", "four", "five", "SIX");
    const merged = mergeThreeWay(base, ours, theirs);
    assert.equal(merged.conflicts, 1);
    assert.equal(merged.text, text("one", "two", "<<<<<<< your version", "mine", "=======", "yours", ">>>>>>> Blox UI", "four", "five", "SIX"));
  });

  test("lines both sides add in the same place conflict unless they are equal", () => {
    const ours = text("one", "two", "three", "mine", "four", "five", "six");
    const theirs = text("one", "two", "three", "theirs", "four", "five", "six");
    assert.equal(mergeThreeWay(base, ours, theirs).conflicts, 1);
    assert.equal(mergeThreeWay(base, ours, ours).conflicts, 0);
  });

  test("nothing changed on either side gives the base back", () => {
    assert.deepEqual(mergeThreeWay(base, base, base), { text: base, conflicts: 0 });
  });
});

describe("closestVersion and distance", () => {
  const v1 = text("a", "b", "c", "d");
  const v2 = text("a", "b", "c", "d", "e", "f");
  const v3 = text("a", "B", "c", "d", "e", "f", "g");

  test("counts removed plus added lines", () => {
    assert.equal(distance(v1, v1), 0);
    assert.equal(distance(v1, v2), 2);
    assert.equal(distance(v2, v3), 3);
  });

  test("finds the version an edited file started from", () => {
    assert.equal(closestVersion(text("a", "b", "c", "d", "e", "f", "mine"), [v1, v2, v3]), v2);
    assert.equal(closestVersion(v1, [v1, v2, v3]), v1);
  });

  test("prefers the newest version on a tie", () => {
    assert.equal(closestVersion(text("x"), [text("a"), text("b")]), text("b"));
  });
});

describe("unifiedDiff", () => {
  test("prints hunks with context and line numbers", () => {
    const before = text("1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12");
    const after = text("1", "2", "THREE", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13");
    assert.equal(
      unifiedDiff(before, after, { from: "old", to: "new", context: 2 }),
      text("--- old", "+++ new", "@@ -1,5 +1,5 @@", " 1", " 2", "-3", "+THREE", " 4", " 5", "@@ -11,2 +11,3 @@", " 11", " 12", "+13"),
    );
  });

  test("is empty when nothing changed", () => {
    assert.equal(unifiedDiff("a\n", "a\r\n"), "");
  });
});

describe("checkFile", () => {
  const v1 = text("import x", "", "export const a = 1;", "export const b = 2;", "export const c = 3;", "export const d = 4;");
  const v2 = text("import x", "", "export const a = 1;", "export const b = 2;", "export const c = 3;", "export const d = 40;");

  test("tells apart untouched, edited and foreign files", () => {
    assert.equal(checkFile({ local: v2, latest: v2, versions: [v1, v2] }).state, "current");
    assert.deepEqual(checkFile({ local: v1, latest: v2, versions: [v1, v2] }), { state: "outdated", result: v2 });
    assert.equal(checkFile({ local: v1.replace("a = 1", "a = 10"), latest: v1, versions: [v1] }).state, "modified");
    const merged = checkFile({ local: v1.replace("a = 1", "a = 10"), latest: v2, versions: [v1, v2] });
    assert.equal(merged.state, "merge");
    assert.equal(merged.result, v2.replace("a = 1", "a = 10"));
    assert.equal(checkFile({ local: text("something", "else", "entirely"), latest: v2, versions: [v1, v2] }).state, "unknown");
    assert.equal(checkFile({ local: v1, latest: v2, versions: [] }).state, "unknown");
    assert.deepEqual(checkFile({ local: null, latest: v2, versions: [] }), { state: "missing", result: v2 });
  });
});
