const DAY = 24 * 60 * 60 * 1000;
function record(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

/** NWS grid values cover ISO-8601 intervals, not one equally weighted row per hour. */
export function summarizeOutdoorHumidity(body: unknown, now = Date.now()) {
  const humidity = record(record(record(body)?.properties)?.relativeHumidity);
  if (humidity?.uom !== "wmoUnit:percent" || !Array.isArray(humidity.values))
    return;
  const end = now + DAY;
  const intervals: { start: number; end: number; value: number }[] = [];
  for (const raw of humidity.values) {
    const row = record(raw);
    if (
      !row ||
      typeof row.value !== "number" ||
      !Number.isFinite(row.value) ||
      row.value < 0 ||
      row.value > 100 ||
      typeof row.validTime !== "string"
    )
      continue;
    const [startText, duration, extra] = row.validTime.split("/");
    if (extra !== undefined || !duration) continue;
    const parts =
      /^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(
        duration,
      );
    if (!parts) continue;
    const ms =
      (Number(parts[1] || 0) * 86400 +
        Number(parts[2] || 0) * 3600 +
        Number(parts[3] || 0) * 60 +
        Number(parts[4] || 0)) *
      1000;
    const start = Date.parse(startText);
    if (!Number.isFinite(start) || !Number.isFinite(ms) || ms <= 0) continue;
    const clippedStart = Math.max(start, now),
      clippedEnd = Math.min(start + ms, end);
    if (clippedEnd > clippedStart)
      intervals.push({
        start: clippedStart,
        end: clippedEnd,
        value: row.value,
      });
  }
  intervals.sort((a, b) => a.start - b.start);
  let cursor = now,
    weighted = 0;
  const values: number[] = [];
  for (const interval of intervals) {
    // Gaps and overlapping/conflicting intervals do not establish a full next-day summary.
    if (interval.start !== cursor) return;
    weighted += interval.value * (interval.end - interval.start);
    cursor = interval.end;
    values.push(interval.value);
  }
  if (cursor !== end || !values.length) return;
  return {
    low: Math.min(...values),
    high: Math.max(...values),
    average: Math.round(weighted / DAY),
  };
}
