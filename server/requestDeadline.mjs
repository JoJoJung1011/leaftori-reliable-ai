// A physical-device request exceeded 25 s; the matching warm public-fixture
// screen took 22.6 s. Keep room for normal variation inside the 80 s total.
export const PHOTO_SCREEN_TIMEOUT_MS = 40_000;

/** Abort cooperative I/O and bound the response even when a dependency ignores abort. */
export async function withTimeLimit(work, milliseconds) {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0)
    throw new Error("Identification deadline reached");
  const controller = new AbortController();
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(() => work(controller.signal)),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Error("Identification deadline reached"));
        }, milliseconds);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
