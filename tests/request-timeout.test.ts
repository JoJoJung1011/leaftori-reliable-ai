import { test } from "node:test";
import assert from "node:assert/strict";
import { withRequestTimeout } from "../src/services/requestTimeout";
test("hung network and JSON body operations return control even when abort is ignored", async () => {
  for (const bodyStalls of [false, true]) {
    let signal: AbortSignal | undefined;
    await assert.rejects(
      withRequestTimeout(async (value) => {
        signal = value;
        if (bodyStalls) await Promise.resolve({ status: 200 });
        return new Promise<never>(() => {});
      }, 10),
      /timed out/,
    );
    assert.equal(signal?.aborted, true);
  }
});
test("successful operations and original failures settle without being replaced by a timeout", async () => {
  assert.equal(await withRequestTimeout(async () => 42, 50), 42);
  await assert.rejects(
    withRequestTimeout(async () => {
      throw new Error("network failure");
    }, 50),
    /network failure/,
  );
});
