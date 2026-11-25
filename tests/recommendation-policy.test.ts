import { test } from "node:test";
import assert from "node:assert/strict";
import {
  resolveRecommendation,
  supportedSpeciesCount,
} from "../server/recommendationPolicy.mjs";

const candidate = (scientificName: string, score: number) => ({
  name: scientificName,
  scientificName,
  score,
});

test("the supported identification scope is the 30 reviewed care species", () => {
  assert.equal(supportedSpeciesCount, 30);
});

test("a clear supported provider result may be confirmed as one species", () => {
  const top = candidate("Ficus elastica", 0.9);
  const result = resolveRecommendation(
    [top, candidate("Ficus lyrata", 0.1)],
    top,
    { status: "primary-clear" },
  );
  assert.equal(result.candidate.scientificName, "Ficus elastica");
  assert.equal(result.candidate.taxonRank, "species");
  assert.equal(result.candidate.canConfirm, true);
});

test("ambiguous same-genus evidence returns one genus and cannot confirm a species", () => {
  const top = candidate("Ficus elastica", 0.51);
  const result = resolveRecommendation(
    [top, candidate("Ficus lyrata", 0.49)],
    top,
    { status: "primary-ambiguous" },
  );
  assert.equal(result.candidate.scientificName, "Ficus");
  assert.equal(result.candidate.taxonRank, "genus");
  assert.equal(result.candidate.canConfirm, false);
});

test("ambiguous cross-genus evidence abstains instead of forcing a familiar species", () => {
  const top = candidate("Ficus elastica", 0.51);
  const result = resolveRecommendation(
    [top, candidate("Treculia africana", 0.49)],
    top,
    { status: "primary-ambiguous" },
  );
  assert.equal(result.candidate.taxonRank, "unresolved");
  assert.equal(result.candidate.scientificName, "Unverified plant");
  assert.equal(result.candidate.canConfirm, false);
});

test("a clear species outside the care scope is reduced to a genus, not remapped", () => {
  const top = candidate("Treculia africana", 0.9);
  const result = resolveRecommendation([top], top, {
    status: "primary-clear",
  });
  assert.equal(result.candidate.scientificName, "Treculia");
  assert.equal(result.candidate.taxonRank, "genus");
  assert.equal(result.resolution.reason, "outside-supported-species");
});

test("local visual selection alone does not promote an ambiguous exact species", () => {
  const selected = candidate("Ficus elastica", 0.49);
  const result = resolveRecommendation(
    [candidate("Ficus lyrata", 0.51), selected],
    selected,
    { status: "local-visual" },
  );
  assert.equal(result.candidate.scientificName, "Ficus");
  assert.equal(result.candidate.taxonRank, "genus");
});
