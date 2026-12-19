const STATUSES = ['wishlist', 'applied', 'assessment', 'interview', 'offer', 'rejected'];

/**
 * Pure function: turns raw per-status counts into dashboard numbers.
 * Kept separate from the database so it can be unit tested without MongoDB.
 *
 * - submitted    = everything that has actually been sent (all except wishlist)
 * - responded    = the company replied in some way (assessment, interview, offer, rejected)
 * - responseRate = responded / submitted, as a whole-number percentage
 * - active       = still in play (applied, assessment, interview)
 */
function computeStats(counts = {}) {
  const byStatus = {};
  for (const s of STATUSES) byStatus[s] = Number(counts[s]) || 0;

  const total = STATUSES.reduce((sum, s) => sum + byStatus[s], 0);
  const submitted = total - byStatus.wishlist;
  const responded =
    byStatus.assessment + byStatus.interview + byStatus.offer + byStatus.rejected;
  const active = byStatus.applied + byStatus.assessment + byStatus.interview;
  const responseRate = submitted > 0 ? Math.round((responded / submitted) * 100) : 0;

  return { total, submitted, responded, active, responseRate, byStatus };
}

module.exports = { STATUSES, computeStats };
