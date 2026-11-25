import { readFileSync } from "node:fs";
const labels = JSON.parse(readFileSync(new URL("../assets/models/plant-labels.json",import.meta.url),"utf8"));
export const normalizeLocalSpecies = name => typeof name === "string" ? name.trim().toLowerCase().replace(/\s+/g," ") : "";
const supported = new Set(labels.filter(name => name !== "None").map(normalizeLocalSpecies));
export const localModelSupports = name => supported.has(normalizeLocalSpecies(name));
export function parseLocalPlantHints(value) {
  if (!Array.isArray(value) || value.length > 3) return [];
  const best = new Map();
  for (const hint of value) {
    if (!hint || typeof hint.scientificName !== "string" || hint.scientificName.length > 100 || !localModelSupports(hint.scientificName) || typeof hint.score !== "number" || !Number.isFinite(hint.score) || hint.score < 0 || hint.score > 1) continue;
    const key=normalizeLocalSpecies(hint.scientificName);
    if (!best.has(key) || best.get(key).score < hint.score) best.set(key,{scientificName:hint.scientificName.trim(),score:hint.score});
  }
  return [...best.values()].sort((a,b)=>b.score-a.score);
}
/** Closed-set models cannot compare candidates whose species are absent from their label set. */
export function reconcileLocalPlantHints(candidates, recommended, rawHints, ambiguous) {
  const hints = parseLocalPlantHints(rawHints);
  const base = {recommended, status: null, skippedCoverage: false};
  if (!recommended || !hints.length) return base;
  if (![...candidates,recommended].every(c=>localModelSupports(c.scientificName))) return {...base,skippedCoverage:true};
  const top = hints[0];
  const match = candidates.find(c=>normalizeLocalSpecies(c.scientificName)===normalizeLocalSpecies(top.scientificName));
  if (ambiguous && top.score >= 0.4 && match) recommended=match;
  const matching = hints.some(h=>h.score>=0.15 && normalizeLocalSpecies(h.scientificName)===normalizeLocalSpecies(recommended.scientificName));
  return {recommended,status:matching?"corroborated":top.score>=0.4?"disagreement":null,skippedCoverage:false};
}
