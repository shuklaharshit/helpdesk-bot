/**
 * Allowlist of emails that can access metrics.
 * Add authorized admin/manager emails here.
 */
export const METRICS_ALLOWLIST: string[] = [
  'admin@example.com',
  'shuklaharshit516@gmail.com',
  // Add more authorized emails here
];

/**
 * Check if an email is allowed to access metrics.
 */
export function isAllowedForMetrics(email: string): boolean {
  return METRICS_ALLOWLIST.includes(email.toLowerCase());
}
