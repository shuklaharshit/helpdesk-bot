"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.METRICS_ALLOWLIST = void 0;
exports.isAllowedForMetrics = isAllowedForMetrics;
/**
 * Allowlist of emails that can access metrics.
 * Add authorized admin/manager emails here.
 */
exports.METRICS_ALLOWLIST = [
    'admin@example.com',
    'shuklaharshit516@gmail.com',
    // Add more authorized emails here
];
/**
 * Check if an email is allowed to access metrics.
 */
function isAllowedForMetrics(email) {
    return exports.METRICS_ALLOWLIST.includes(email.toLowerCase());
}
//# sourceMappingURL=allowlist.js.map