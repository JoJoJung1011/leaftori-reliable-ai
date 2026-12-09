# Implementation notes

These notes cover the pieces included in this repo. The mobile screens and the
running identification service are in the full app workspace.

## The optional local check

The main identification comes from Pl@ntNet. The app can also run Google AIY
Plants V1 locally and send its top three labels with the photo request.

Before reading the local model's output, `validateLocalModelTensors` checks for
one uint8 input with shape `[1, 224, 224, 3]` and one uint8 output whose label
count matches the vocabulary. A different model format should fail here rather
than produce plausible-looking scores from the wrong bytes.

`createOptionalCheck` allows one active operation at a time. After 2.5 seconds,
the caller gets an empty result. The underlying native task may still be
running, so subsequent calls also get an empty result until it finishes. Its
late result belongs only to the original request. A failed task clears the
active slot so a later attempt can retry.

## Comparing labels

`parseLocalPlantHints` accepts up to three hints. Names must be in the model's
vocabulary and scores must be finite numbers between 0 and 1. Duplicate names
keep the higher score.

`reconcileLocalPlantHints` compares results only if the local vocabulary contains
all the provider candidates being considered. Otherwise it returns
`skippedCoverage: true` and keeps the provider's recommendation.

When coverage is complete, local hints can influence an ambiguous recommendation.
That selection still goes through `resolveRecommendation`: a local match alone
doesn't establish an exact species. The final result can be a reviewed species,
a genus, or an unresolved identity. The tests include same-genus and cross-genus
ambiguity, along with a clear result outside the care-profile list.

## Request timeouts

Both timeout helpers wrap the complete operation, including JSON decoding. They
abort cooperative work and also race it against a timer, since a dependency
can ignore the abort signal. This returns control to the caller even when the
underlying promise never settles.

## Humidity intervals

`summarizeOutdoorHumidity` reads NWS grid values in percent, clips them to the
next 24 hours, and sorts them by start time. Each interval must begin exactly
where the previous one ended. Gaps or overlaps make the summary unavailable.

The average is the sum of `humidity × interval duration`, divided by 24 hours.
For example, six hours at 20% and eighteen hours at 80% gives 65%, rather than
the 50% you'd get by averaging the two rows.
