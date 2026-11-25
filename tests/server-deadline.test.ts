import { test } from "node:test";
import assert from "node:assert/strict";
import { withTimeLimit } from "../server/requestDeadline.mjs";

test("the server deadline returns control when work ignores cancellation", async () => {
  let signal: AbortSignal | undefined;
  await assert.rejects(
    withTimeLimit(async (value: AbortSignal) => {
      signal = value;
      return new Promise<never>(() => {});
    }, 10),
    /deadline reached/,
  );
  assert.equal(signal?.aborted, true);
});

test("successful work and original failures keep their meaning", async () => {
  assert.equal(await withTimeLimit(async () => "ok", 50), "ok");
  await assert.rejects(
    withTimeLimit(async () => {
      throw new Error("provider failure");
    }, 50),
    /provider failure/,
  );
});

test("invalid budgets fail before work begins", async () => {
  for (const value of [0, -1, Number.NaN]) {
    await assert.rejects(withTimeLimit(async () => "unused", value), /deadline reached/);
  }
});

