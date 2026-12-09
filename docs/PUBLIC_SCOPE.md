# What's in this repo

I pulled out the identification policies, timeout helpers, and humidity
summarizer so they're easy to read and test on their own. Their tests, plant
labels, and care-profile data are included too.

The screenshots show the app during development. The journal entry was used
for testing; it isn't a verified identification result.

The full app also has screens, local storage, reminders, photo handling, and a
beta API. Those aren't included here, so this repo won't launch the mobile app
or serve an identification endpoint.

Credentials, beta access codes, user records, device logs, signing files, and
build outputs stay in the private workspace. The TFLite binary is also omitted;
its source is linked in the model attribution note.
