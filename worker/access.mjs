// Entitlement policy only. Callers must supply server-verified payment records.
export const ACCESS_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
export function evaluateAccess(records, owner, now = Date.now()) {
  if (!owner || !Number.isFinite(now)) return { active: false, expiresAt: null };
  const relevant = records.filter(r => r && r.owner === owner && r.product === 'all-information-seven-days' && typeof r.paymentId === 'string' && r.paymentId.length > 0);
  // Refund evidence wins over stale paid events for the same transaction.
  const revoked = new Set(relevant.filter(r => ['refunded', 'refund_pending', 'access_revoked'].includes(r.status)).map(r => r.paymentId));
  const starts = new Map();
  for (const r of relevant) {
    const time = Date.parse(r.paidAt);
    if (r.status !== 'paid' || revoked.has(r.paymentId) || !Number.isFinite(time) || time > now) continue;
    starts.set(r.paymentId, Math.min(starts.get(r.paymentId) ?? time, time));
  }
  const ends = [...starts.values()].map(t => t + ACCESS_DURATION_MS).filter(t => t > now);
  return { active: ends.length > 0, expiresAt: ends.length ? new Date(Math.max(...ends)).toISOString() : null };
}
