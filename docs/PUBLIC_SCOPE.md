# Public scope

This repository was prepared as a code-review sample from a larger private
mobile application workspace.

## Included

- representative reliability and policy modules;
- the data files required to run those modules;
- focused tests;
- architecture and validation documentation; and
- one product screenshot with no user information.

## Excluded

- `.env` files, API keys, beta access tokens, and signing material;
- temporary relay hostnames and private service configuration;
- user photos, plant journals, location records, and device backups;
- build outputs, native binaries, provisioning profiles, and test logs;
- private screening-worker implementation and operator scripts;
- the TFLite binary and the complete application UI; and
- unrelated marketing-site code.

The extract is intentionally not deployable as a complete service. Its purpose
is to make a narrow set of engineering decisions reviewable without expanding
the public attack surface or implying that omitted production dependencies are
available.

