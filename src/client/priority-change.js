/**
 * Priority Change Handler — onChange on x_1980074_enterpri_incident, field: priority.
 * Updates urgency/impact and surfaces a warning for critical priorities.
 *
 * Performance: always check `isLoading` first and return immediately — the
 *   platform fires onChange during form load too, and this guard prevents
 *   redundant work on every form render.
 * Security: this is presentation logic only; the SLA-mandatory-fields rule
 *   for a Resolved incident lives in dp_incident_resolution_required
 *   (data-policies.now.ts), not here.
 */
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading) return;
    /* TODO: Handle priority change - update urgency/impact fields, show warnings for critical priorities */
}
