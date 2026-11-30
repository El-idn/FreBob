/** Shared focus-sync cooldown — tab hopping should not wake free Render every time. */
const FOCUS_SYNC_COOLDOWN_MS = 30_000;

let lastFocusSyncAt = 0;

export function shouldRunFocusSync(now = Date.now()): boolean {
  if (now - lastFocusSyncAt < FOCUS_SYNC_COOLDOWN_MS) return false;
  lastFocusSyncAt = now;
  return true;
}

/** Test helper / forced refresh. */
export function resetFocusSyncCooldown(): void {
  lastFocusSyncAt = 0;
}
