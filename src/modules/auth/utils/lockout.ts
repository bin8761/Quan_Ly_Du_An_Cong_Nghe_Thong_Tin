export interface LockoutState {
  failedAttempts: number;
  lockedUntil: Date | null;
}

export interface LockoutConfig {
  maxAttempts: number;
  lockoutMs: number;
}

export interface LockoutResult extends LockoutState {
  locked: boolean;
  lockedJustNow: boolean;
}

export function isLocked(state: LockoutState, now: Date = new Date()): boolean {
  return !!state.lockedUntil && state.lockedUntil.getTime() > now.getTime();
}

export function recordFailedAttempt(
  state: LockoutState,
  config: LockoutConfig,
  now: Date = new Date()
): LockoutResult {
  if (isLocked(state, now)) {
    return { ...state, locked: true, lockedJustNow: false };
  }

  const attempts = state.failedAttempts + 1;
  if (attempts >= config.maxAttempts) {
    const lockedUntil = new Date(now.getTime() + config.lockoutMs);
    return {
      failedAttempts: 0,
      lockedUntil,
      locked: true,
      lockedJustNow: true
    };
  }

  return {
    failedAttempts: attempts,
    lockedUntil: null,
    locked: false,
    lockedJustNow: false
  };
}

export function clearLockout(): LockoutState {
  return {
    failedAttempts: 0,
    lockedUntil: null
  };
}
