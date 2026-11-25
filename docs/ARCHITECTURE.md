# Architecture notes

## Design goal

The identification path should remain useful when an optional component is
slow, unavailable, or unable to represent the provider's candidates. It should
also communicate uncertainty without silently converting a broad suggestion
into an exact species.

## Trust and responsibility boundaries

| Boundary | Responsibility | Failure behavior |
| --- | --- | --- |
| Mobile photo preparation | Prepare only the user-selected image and validate the local model contract. | Skip the supplemental signal. |
| Optional local inference | Produce at most three vocabulary-backed hints inside a short budget. | Return an empty hint list; do not block the primary path. |
| Primary provider | Return ranked botanical candidates. | Surface an identification error; do not fabricate a local-only answer. |
| Server reconciliation | Compare signals only when the local vocabulary covers every relevant candidate. | Preserve the primary ordering and mark the local check as skipped. |
| Recommendation policy | Choose species, genus, or unresolved output from the available evidence. | Reduce precision or abstain. |
| Care-profile boundary | Enable exact-species care only inside the reviewed profile set. | Keep care guidance limited. |

## Optional work is isolated, not merely timed

`createOptionalCheck` maintains one active operation. If native inference times
out, that operation may still be running because not every native dependency
honors cancellation. A second photo therefore receives an immediate fallback
until the old task settles. The old result is discarded instead of being reused
for the new photo.

This addresses two different risks:

- latency: optional work must not delay the main path; and
- cross-request contamination: late results must not attach to a different
  photo.

## Closed-set coverage rule

A classifier can only compare labels that exist in its vocabulary. If the
primary provider returns `Ficus elastica` but the bundled model does not contain
that class, a high score for `Monstera deliciosa` is not contrary evidence. The
resolver sets `skippedCoverage` and leaves the provider recommendation intact.

Hints are accepted only when they have a known label, a finite score in
`[0, 1]`, a bounded scientific-name length, and a maximum list size of three.
Duplicate normalized names keep only their strongest score.

## Precision ladder

The recommendation policy has three output levels:

1. **Species** — exact evidence and a reviewed species profile.
2. **Genus** — exact evidence outside the reviewed set, or ambiguity where the
   leading candidates agree at genus level.
3. **Unresolved** — cross-genus conflict, unsupported ambiguity, or no usable
   candidate.

The policy never substitutes a lower-ranked familiar plant merely because the
application has a care profile for it.

## Deadline semantics

The client timeout and server deadline race the complete asynchronous operation,
not only the initial network response. This includes response-body decoding and
dependencies that ignore `AbortSignal`. Cooperative work is aborted, while the
race guarantees that control still returns to the caller.

## Environmental interval semantics

NWS grid humidity values describe ISO-8601 intervals, which may have different
durations. The summarizer clips intervals to the next 24 hours, sorts them,
requires exact continuous coverage, and calculates a duration-weighted average.
Gaps, overlaps, invalid values, stale intervals, and unexpected units return no
summary.

