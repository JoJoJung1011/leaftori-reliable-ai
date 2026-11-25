# Validation record

## Reproducible checks in this repository

Run:

```sh
npm install
npm test
npm run typecheck
```

Current extract result: **19 passed, 0 failed**, with TypeScript checking also
passing.

The focused suite covers:

- timeout fallback for a native operation that never settles;
- prevention of overlapping or stale optional results;
- recovery after a rejected model load;
- tensor data-type, shape, and label-count mismatches;
- vocabulary validation, sorting, and deduplication;
- refusal to compare provider candidates outside the local model's coverage;
- species, genus, and unresolved recommendation outcomes;
- whole-operation deadlines when abort is ignored;
- correct duration weighting of NWS intervals; and
- rejection of incomplete, overlapping, invalid, stale, or unit-mismatched
  environmental data.

## Evidence boundaries

Passing these tests establishes behavior of the included policy and utility
modules. It does not establish:

- plant-identification accuracy on a representative population;
- calibration of model scores;
- medical, agricultural, or disease-diagnosis validity;
- production latency, throughput, or GPU performance;
- Android/iOS device compatibility for this extract;
- availability of the private screening service or primary provider; or
- readiness for an app-store release.

The source product has broader application, server, browser, simulator, and
physical-device checks. Those operational logs are intentionally not included
because they contain environment-specific details and are not required to audit
the policies in this repository.

## Model artifact

The production workspace uses Google AIY Plants V1 as a supplemental TFLite
classifier. The model binary is omitted from this case-study repository; only
the label vocabulary and attribution note required by the included policy code
are present. See `assets/models/AIY-PLANTS-V1.md`.

