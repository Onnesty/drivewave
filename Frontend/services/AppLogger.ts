// Set to false to mute app logs, or true to enable them in any build.
import type { LogDetails } from '@app-types/AppLoggerTypes';
export const ENABLE_APP_LOGGING: boolean = __DEV__;

export function logEvent(event: string, details?: LogDetails): void {
  if (!ENABLE_APP_LOGGING) return;

  const message = `[DriveWave] ${event}`;
  if (details) {
    console.log(message, details);
  } else {
    console.log(message);
  }
}

export function logError(event: string, error: unknown): void {
  if (ENABLE_APP_LOGGING) {
    console.error(`[DriveWave] ${event}`, error);
  }
}
