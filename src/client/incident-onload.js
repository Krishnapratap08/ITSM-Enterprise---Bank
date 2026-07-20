/**
 * Incident Form Load — onLoad on x_1980074_enterpri_incident.
 * Configures a new incident form's default field visibility and hides
 * resolution fields until the form is actually on a Resolved record (the
 * mandatory/visible behavior itself is UI Policy uip_show_resolution_fields
 * plus Data Policy dp_incident_resolution_required — this just sets the
 * initial affordance on a brand-new, empty form).
 */
function onLoad() {
    if (!g_form.isNewRecord()) {
        return;
    }
    g_form.setVisible('resolution_code', false);
    g_form.setVisible('resolution_notes', false);
    g_form.setVisible('resolved_by', false);
    g_form.setVisible('resolved_at', false);

    if (!g_form.getValue('impact')) {
        g_form.setValue('impact', '3');
    }
    if (!g_form.getValue('urgency')) {
        g_form.setValue('urgency', '3');
    }
}
