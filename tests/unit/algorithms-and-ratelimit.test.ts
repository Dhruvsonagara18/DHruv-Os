import assert from "node:assert/strict";
import test from "node:test";
import { generateAlgorithmSteps } from "../../lib/playground/algorithms";
import { checkRateLimit } from "../../lib/utils/rate-limit";

test("all sorting algorithms produce a valid sorted final array", () => {
  const input = [42, 7, 19, 3, 25, 12];
  const expected = [...input].sort((a, b) => a - b);

  for (const id of [
    "bubble-sort",
    "selection-sort",
    "insertion-sort",
    "merge-sort",
    "quick-sort",
  ] as const) {
    const steps = generateAlgorithmSteps(id, input, 0);
    const last = steps[steps.length - 1];
    assert.equal(last.kind, "array");
    if (last.kind === "array") {
      assert.deepEqual(last.values, expected, `${id} failed to sort array`);
    }
  }
});

test("linear-search and binary-search find existing targets accurately", () => {
  const lin = generateAlgorithmSteps("linear-search", [5, 14, 9, 21], 9);
  const linLast = lin[lin.length - 1];
  assert.equal(linLast.kind, "array");
  if (linLast.kind === "array") {
    assert.equal(linLast.foundIndex, 2);
  }

  const bin = generateAlgorithmSteps("binary-search", [30, 10, 50, 20, 40], 40);
  const binLast = bin[bin.length - 1];
  assert.equal(binLast.kind, "array");
  if (binLast.kind === "array") {
    assert.equal(binLast.foundIndex, 3);
  }
});

test("dijkstra computes exact shortest distances from A", () => {
  const steps = generateAlgorithmSteps("dijkstra", [], 0, "A");
  const last = steps[steps.length - 1];
  assert.equal(last.kind, "graph");
  if (last.kind === "graph") {
    assert.deepEqual(last.distances, {
      A: 0,
      B: 3,
      C: 2,
      D: 6,
      E: 8,
      F: 11,
    });
  }
});

test("checkRateLimit enforces max requests per window", () => {
  const ns = `test-${Date.now()}`;
  assert.equal(checkRateLimit(ns, "ip1", 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(ns, "ip1", 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(ns, "ip1", 2, 60_000).allowed, false);
  assert.equal(checkRateLimit(ns, "ip2", 2, 60_000).allowed, true);
});
