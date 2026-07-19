/**
 * Incident Form Load — onLoad on x_1980074_enterpri_incident.
 * Configures a new incident form's default field visibility.
 *
 * Security: client scripts are for UX only — never treat this as an access
 *   control layer. Any field visibility/mandatory rule that matters for
 *   compliance belongs in a Data Policy (see data-policies.now.ts), which
 *   enforces server-side regardless of what the client script does.
 * Performance: onLoad runs once per form render — avoid GlideAjax calls here
 *   unless strictly necessary; prefer g_form field APIs (setVisible,
 *   setMandatory) which are synchronous and local to the loaded form.
 */
function onLoad() {
    /* TODO: Configure new incident form with default field values and visibility settings */
}
