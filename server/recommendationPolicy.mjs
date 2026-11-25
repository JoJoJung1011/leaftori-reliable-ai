import { readFileSync } from "node:fs";

const profiles = JSON.parse(
  readFileSync(
    new URL("../src/features/plants/careData.json", import.meta.url),
    "utf8",
  ),
);

function normalize(value) {
  return typeof value === "string"
    ? value.trim().toLowerCase().replace(/\s+/g, " ")
    : "";
}

const supportedAliases = new Map();
for (const profile of profiles) {
  for (const alias of [profile.scientificName, ...(profile.synonyms || [])]) {
    const key = normalize(alias);
    if (!key) continue;
    const existing = supportedAliases.get(key);
    supportedAliases.set(
      key,
      existing && existing.scientificName !== profile.scientificName
        ? null
        : profile,
    );
  }
}

export const supportedSpeciesCount = profiles.length;

export function supportedPlant(value) {
  return supportedAliases.get(normalize(value)) || undefined;
}

function genusOf(value) {
  const genus = String(value || "").trim().split(/\s+/)[0];
  return /^[A-Z][A-Za-z-]{1,39}$/.test(genus) ? genus : undefined;
}

function exactEvidence(verification) {
  return (
    ["primary-clear", "corroborated"].includes(verification?.status) ||
    (verification?.status === "multiview" && verification?.agreement === true)
  );
}

export function resolveRecommendation(candidates, recommended, verification) {
  if (!recommended)
    return {
      candidate: undefined,
      resolution: {
        rank: "unresolved",
        supported: false,
        canConfirm: false,
        reason: "no-provider-candidate",
      },
    };

  const profile = supportedPlant(recommended.scientificName);
  if (profile && exactEvidence(verification))
    return {
      candidate: {
        ...recommended,
        scientificName: profile.scientificName,
        taxonRank: "species",
        supported: true,
        canConfirm: true,
      },
      resolution: {
        rank: "species",
        supported: true,
        canConfirm: true,
        reason: "supported-species-with-exact-evidence",
      },
    };

  const ordered = [
    recommended,
    ...candidates.filter(
      (candidate) =>
        normalize(candidate.scientificName) !==
        normalize(recommended.scientificName),
    ),
  ];
  const genus = genusOf(recommended.scientificName);
  const comparableGenera = ordered
    .slice(0, 2)
    .map((candidate) => genusOf(candidate.scientificName))
    .filter(Boolean);
  const genusAgreement =
    comparableGenera.length >= 2 &&
    comparableGenera.every((candidateGenus) => candidateGenus === genus);
  if (genus && (exactEvidence(verification) || genusAgreement))
    return {
      candidate: {
        name: genus,
        scientificName: genus,
        score: recommended.score,
        taxonRank: "genus",
        supported: false,
        canConfirm: false,
      },
      resolution: {
        rank: "genus",
        supported: false,
        canConfirm: false,
        reason: profile
          ? "supported-species-not-exactly-resolved"
          : "outside-supported-species",
      },
    };

  return {
    candidate: {
      name: "Plant identity not verified",
      scientificName: "Unverified plant",
      score: recommended.score,
      taxonRank: "unresolved",
      supported: false,
      canConfirm: false,
    },
    resolution: {
      rank: "unresolved",
      supported: false,
      canConfirm: false,
      reason: profile
        ? "supported-species-with-conflicting-evidence"
        : "outside-supported-species-with-conflicting-evidence",
    },
  };
}
