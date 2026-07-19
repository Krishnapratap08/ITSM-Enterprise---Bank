import { GlideRecord } from '@servicenow/glide';

/**
 * Calculate SLA on Priority Change — after update on x_1980074_enterpri_incident (order 200).
 * Recalculates SLA targets when `priority` changes on an existing incident.
 *
 * Performance: guard the whole body with
 *   `if (current.priority.changes())` (or compare current.priority vs
 *   previous.priority) so this only does work on the update that actually
 *   changed priority, not every incident update. Delegate the actual
 *   calculation to SLACalculator rather than duplicating GlideRecord/SLA
 *   lookup logic in the Business Rule body.
 * Security: this is an `after` rule — current is already committed, so any
 *   further field writes here must call current.update() explicitly, and
 *   should use setWorkflow(false) to avoid re-triggering this same rule.
 */
export function calculateSla(current: GlideRecord<'x_1980074_enterpri_incident'>, previous: GlideRecord<'x_1980074_enterpri_incident'>) {
    // TODO: Recalculate SLA targets when incident priority changes
}
