const UNIT_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

export const DURATION_PATTERN = /^(\d+)([smhd])$/;

// Convert "15m", "7d", ... to milliseconds
export function durationToMs(value) {
  const match = DURATION_PATTERN.exec(value);
  if (!match) {
    throw new Error(`Invalid duration "${value}". Use formats like 30s, 15m, 1h, 7d.`);
  }
  const [, amount, unit] = match;
  return Number(amount) * UNIT_MS[unit];
}
