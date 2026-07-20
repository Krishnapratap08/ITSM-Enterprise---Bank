/**
 * Priority Change Handler — onChange on x_1980074_enterpri_incident, field: priority.
 * Surfaces a warning for critical priorities. Does not attempt to derive
 * priority from urgency/impact here (that direction — impact+urgency ->
 * priority — is owned server-side by set-incident-defaults.ts on insert and
 * intentionally left alone on manual priority edits, so a user can override
 * the computed default without a client script silently fighting them).
 */
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || oldValue === newValue) return;

    if (newValue === '1') {
        g_form.showFieldMsg('priority', 'Critical priority — ensure this incident is actively worked and escalated if unresolved within SLA.', 'warning');
    } else {
        g_form.hideFieldMsg('priority', true);
    }
}
