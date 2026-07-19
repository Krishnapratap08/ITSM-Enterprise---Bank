import { GlideRecord } from '@servicenow/glide';

/**
 * Auto Close Resolved Incidents — after update on x_1980074_enterpri_incident (order 300).
 * Closes incidents that have sat in Resolved (state=6) for a configured
 * grace period without caller reopening them.
 *
 * Note: a per-record "after update" Business Rule cannot itself wait days —
 *   the actual grace-period sweep belongs in a Scheduled Script
 *   (see ScheduledScript in the Fluent API) that queries
 *   addQuery('state', 6).addQuery('resolved_at', '<=', gs.daysAgo(N)) and
 *   closes matches in bulk. This Business Rule's role is limited to
 *   reacting to the state transition itself (e.g. stamping resolved_at when
 *   state first becomes 6) — do not implement a sleep/poll loop here.
 * Performance: guard with `if (current.state.changes() && current.state == 6)`
 *   so this does no work on unrelated field updates.
 */
export function autoCloseIncidents(current: GlideRecord<'x_1980074_enterpri_incident'>, previous: GlideRecord<'x_1980074_enterpri_incident'>) {
    // TODO: Auto-close incidents that have been in resolved state for configured duration
}
