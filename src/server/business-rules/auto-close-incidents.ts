import { GlideRecord, GlideDateTime } from '@servicenow/glide';

const AUTO_CLOSE_GRACE_PERIOD_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

/**
 * Auto Close Resolved Incidents — after update on x_1980074_enterpri_incident (order 300).
 * Stamps resolved_at the moment an incident first becomes Resolved, and
 * auto-closes it once it has already been sitting Resolved for the grace
 * period, on the next update that touches the record.
 *
 * Note: this only fires on a write to the record. An incident that becomes
 * Resolved and is never opened/saved again will not be swept by this rule
 * alone — that unattended case needs a Scheduled Script querying
 * state=6 AND resolved_at older than the grace period, which is out of
 * scope for a per-record Business Rule (see docs/FUTURE_IMPROVEMENTS.md).
 */
export function autoCloseIncidents(current: GlideRecord<'x_1980074_enterpri_incident'>, previous: GlideRecord<'x_1980074_enterpri_incident'>) {
    if (current.getValue('state') !== '6') {
        return;
    }

    if (current.state.changes()) {
        current.setValue('resolved_at', new GlideDateTime().getValue());
        return;
    }

    const resolvedAtValue = current.getValue('resolved_at');
    if (!resolvedAtValue) {
        return;
    }
    const resolvedAt = new GlideDateTime(resolvedAtValue);
    const now = new GlideDateTime();
    if ((now.getNumericValue() - resolvedAt.getNumericValue()) > AUTO_CLOSE_GRACE_PERIOD_MS) {
        current.setValue('state', '7');
        current.update();
    }
}
