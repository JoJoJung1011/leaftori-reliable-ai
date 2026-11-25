import { test } from "node:test";
import assert from "node:assert/strict";
import {
  localModelSupports,
  parseLocalPlantHints,
  reconcileLocalPlantHints,
} from "../server/localModelPolicy.mjs";

const candidate = (scientificName: string, score: number) => ({
  scientificName,
  name: scientificName,
  score,
});

test("a closed-set model cannot dispute a species missing from its vocabulary", () => {
  assert.equal(localModelSupports("Monstera deliciosa"), true);
  assert.equal(localModelSupports("Ficus elastica"), false);

  const candidates = [
    candidate("Ficus elastica", 0.5),
    candidate("Monstera deliciosa", 0.4),
  ];
  const result = reconcileLocalPlantHints(
    candidates,
    candidates[0],
    [candidate("Monstera deliciosa", 0.9)],
    true,
  );

  assert.equal(result.recommended.scientificName, "Ficus elastica");
  assert.equal(result.status, null);
  assert.equal(result.skippedCoverage, true);
});

test("valid hints are vocabulary checked, sorted, and deduplicated", () => {
  const candidates = [
    candidate("Monstera deliciosa", 0.5),
    candidate("Aloe vera", 0.4),
  ];
  const hints = parseLocalPlantHints([
    candidate("Monstera deliciosa", 0.2),
    candidate("Aloe vera", 0.8),
    candidate("ALOE   VERA", 0.6),
  ]);

  assert.equal(hints.length, 2);
  assert.equal(hints[0].scientificName, "Aloe vera");
  const result = reconcileLocalPlantHints(candidates, candidates[0], hints, true);
  assert.equal(result.recommended.scientificName, "Aloe vera");
  assert.equal(result.status, "corroborated");
  assert.deepEqual(
    parseLocalPlantHints([
      candidate("Ficus elastica", 1),
      candidate("imaginary plant", 1),
      candidate("Aloe vera", Number.NaN),
    ]),
    [],
  );
});

