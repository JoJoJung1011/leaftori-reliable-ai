# Leaftori — Reliable Mobile AI Case Study

Leaftori is a local-first plant-care application built with React Native,
TypeScript, and Expo. This repository is a focused, reviewable extract of the
reliability work behind its photo-identification and environmental-data paths.

It is not a complete app release. Private beta infrastructure, provider
credentials, device logs, user data, production identifiers, and the full UI
workspace are deliberately excluded.

![Leaftori guide on a mobile screen](assets/screenshots/leaftori-guide.jpg)

## Engineering questions

This case study answers four practical questions:

1. How can optional on-device inference help without delaying the primary user
   flow?
2. How should a closed-set classifier behave when the provider returns a class
   outside its vocabulary?
3. When should an identification system reduce precision or abstain instead of
   inventing certainty?
4. How can interval-based environmental data be summarized without hiding gaps,
   overlaps, or invalid units?

## What the code demonstrates

- A strict tensor contract for a quantized TFLite model: input/output count,
  data type, shape, and label count must all match before scores are read.
- A 2.5-second optional-check boundary that prevents a slow native model from
  blocking the primary request or leaking an old photo's result into a new one.
- Coverage-aware reconciliation: a closed-set local model cannot override or
  dispute a species it cannot represent.
- Conservative taxonomic resolution: ambiguous evidence becomes a genus-level
  result or an explicit unresolved state, never a convenient supported species.
- Whole-operation deadlines that still return control when a dependency ignores
  cancellation or stalls while decoding a response body.
- Time-weighted NWS humidity aggregation that rejects incomplete, overlapping,
  stale, invalid, or unit-mismatched interval data.

## System overview

```mermaid
flowchart LR
    Photo[User-authorized photo] --> Screen[Required subject screening]
    Screen --> Primary[Primary identification provider]
    Photo --> Local[Optional on-device TFLite model]
    Local --> Bound{2.5 s boundary}
    Primary --> Resolve[Coverage-aware resolver]
    Bound -->|comparable signal or fallback| Resolve
    Resolve -->|exact evidence| Species[Reviewed species]
    Resolve -->|same-genus ambiguity| Genus[Genus-level result]
    Resolve -->|conflict or unsupported| Abstain[Unresolved]
```

The local classifier is supplemental. It cannot turn a provider suggestion into
proof, and failure or timeout does not remove a usable primary result.

## Run the focused checks

```sh
npm install
npm test
npm run typecheck
```

The 19 focused tests exercise hanging optional work, stale-result isolation, tensor
contract rejection, closed-set coverage, conservative taxonomic resolution,
deadline behavior, and interval validation.

## Repository map

| Path | Purpose |
| --- | --- |
| `src/services/optionalCheck.ts` | Bounds and isolates optional native work. |
| `src/services/localModelInput.ts` | Verifies the TFLite tensor contract. |
| `server/localModelPolicy.mjs` | Validates hints and enforces vocabulary coverage. |
| `server/recommendationPolicy.mjs` | Resolves species, genus, or abstention. |
| `src/services/requestTimeout.ts` | Bounds complete asynchronous operations. |
| `src/services/weatherHumidity.ts` | Validates and weights NWS time intervals. |
| `tests/` | Focused regression cases for the included modules. |
| `docs/ARCHITECTURE.md` | Boundaries, data flow, and design rationale. |
| `docs/VALIDATION.md` | Reproducible checks and explicit limitations. |
| `docs/PUBLIC_SCOPE.md` | What was intentionally excluded from publication. |

## Why this is a case study

The full product combines native UI, local persistence, notification flows,
weather context, a private screening worker, and an authenticated beta API. A
smaller extract makes the reliability decisions easier to audit and avoids
publishing operational details that are unrelated to the engineering argument.

No CUDA, GPU benchmark, or production-scale inference claim is made here. The
value of this sample is the explicit contracts around uncertain model output,
bounded execution, validation, and reproducible failure cases.

## Author

**Joelis Jung (정새하)**  
Bioengineering student at Santa Clara University  
[GitHub profile](https://github.com/JoJoJung1011)

