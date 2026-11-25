/** A slow optional check must not stall the primary flow or leak one photo's result into another. */
export function createOptionalCheck<Input, Result>(
  work: (input: Input) => Promise<Result>,
  fallback: () => Result,
  timeoutMs = 2500,
) {
  let active: Promise<Result> | undefined;
  return async (input: Input): Promise<Result> => {
    // A timed-out native operation may still be running. Do not overlap it or reuse its result.
    if (active) return fallback();
    const task = Promise.resolve().then(() => work(input)).catch(() => fallback());
    active = task;
    void task.then(() => { if (active === task) active = undefined; });
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        task,
        new Promise<Result>((resolve) => { timer = setTimeout(() => resolve(fallback()), timeoutMs); }),
      ]);
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  };
}
