# Leaftori

A plant-care app I've been building with React Native, Expo, and TypeScript.
You can keep a plant journal, add photos, check care guidance, and use a photo
to look up a plant.

<p>
  <img src="assets/screenshots/plant-journal.jpg" alt="Plant journal with a watering follow-up and the turtle companion" height="480" />
  <img src="assets/screenshots/add-plant.jpg" alt="Add Plant screen with a nickname field and optional species details" height="480" />
</p>

*Screens from an earlier development build, when the app was still labeled
PlantPal. The plant shown is a test entry.*

I wanted the everyday part of the app to stay simple: add a nickname, keep track
of changes, and check the plant before watering it. Photo identification is
useful, but a guess about a species shouldn't automatically become care advice.

This repo contains a small selection of the code behind identification and
weather handling. The full mobile app is in a separate workspace.

## A few things I worked through

### Keeping the local model from holding up a photo request

Pl@ntNet provides the main identification. I also integrated a TFLite classifier
as an optional second signal. It gets 2.5 seconds before the app continues
without it.

The awkward part is that timing out doesn't necessarily stop native inference.
If the user chooses another photo while the old operation is still running, I
skip the local check for the new request. The old result can't be reused for
the new photo. That behavior lives in
[`optionalCheck.ts`](src/services/optionalCheck.ts), with tests for a hanging
operation and late results.

### Knowing when the models can't be compared

The local classifier doesn't have every plant in its label set. For example,
it contains *Monstera deliciosa* but not *Ficus elastica*. A high Monstera score
doesn't help settle a result that includes Ficus if the local model couldn't
have chosen Ficus in the first place.

[`localModelPolicy.mjs`](server/localModelPolicy.mjs) checks that coverage before
comparing the results. Separately,
[`recommendationPolicy.mjs`](server/recommendationPolicy.mjs) can return a genus
or leave the identity unresolved when the evidence is too ambiguous. Exact
species results are limited to the 30 species with reviewed care profiles.

### Getting the weather summary right

The humidity data from NWS comes in intervals of different lengths. Averaging
the rows would give each interval the same weight, even if one lasts much longer
than another.

[`weatherHumidity.ts`](src/services/weatherHumidity.ts) weights each value by
its duration over the next 24 hours. If the data has gaps or overlapping
intervals, it leaves the summary out.

## Running the tests

```sh
npm ci
npm test
npm run typecheck
```

There are 19 tests in this extract. They cover the cases above, tensor format
checks, and request deadlines. They check code behavior; recognition accuracy
still needs a larger evaluation set.

More detail: [implementation notes](docs/ARCHITECTURE.md),
[test notes](docs/VALIDATION.md), and [what's included](docs/PUBLIC_SCOPE.md).

[Joelis Jung](https://github.com/JoJoJung1011)
