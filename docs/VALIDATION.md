# Test notes

The public extract has 19 tests. At its initial publication, all 19 passed,
along with the TypeScript check.

```sh
npm ci
npm test
npm run typecheck
```

The cases I wanted to keep visible here are a local operation that never
finishes, a result arriving after its photo request has timed out, a tensor
format that doesn't match the labels, and candidates the local model can't
represent. There are also tests for ambiguous species results and stalled
network/body-decoding operations.

For weather, the tests use fixed timestamps and constructed intervals. They
check duration weighting, clipping to a day, gaps, overlaps, bad units, and
invalid values.

These tests don't measure plant-recognition accuracy. The full app has had
small photo evaluations and device checks, but I still need a larger,
representative set before making an accuracy claim. This extract also doesn't
run the native TFLite runtime or make live provider requests.

The model binary is left out. Its label list is included so the coverage policy
can run; model source and attribution are in
[`AIY-PLANTS-V1.md`](../assets/models/AIY-PLANTS-V1.md).
