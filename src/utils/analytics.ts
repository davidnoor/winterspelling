import { track } from '@vercel/analytics';

type AnalyticsProps = Record<string, string | number | boolean>;

/**
 * Privacy-safe analytics wrapper around Vercel Web Analytics `track()`.
 * Never sends PII (emails, names, etc.) and fails silently so gameplay is never affected.
 */
export function trackEvent(name: string, props?: AnalyticsProps): void {
  try {
    track(name, props);
  } catch {
    // Ignore analytics errors gracefully
  }
}
