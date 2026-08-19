/**
 * Deterministic calculation of content age in seconds.
 *
 * Requirements:
 * - same instant => 0
 * - +1 hour => 3600
 * - +24 hours => 86400
 * - timezone offsets representing same instant must give same age
 * - observation before publication must be rejected (throws Error)
 * - no negative content age silently persisted
 */
export function calculateContentAgeSeconds(
  publishedAt: Date,
  observedAt: Date,
): number {
  const diffMs = observedAt.getTime() - publishedAt.getTime();
  if (diffMs < 0) {
    throw new Error(
      "Observation time cannot be before content publication time.",
    );
  }
  return Math.floor(diffMs / 1000);
}
