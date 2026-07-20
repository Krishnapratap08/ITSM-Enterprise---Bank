/**
 * Change Request Validation — onSubmit on x_1980074_enterpri_change.
 * Fails fast with an in-context message before submission for Normal/
 * Emergency changes missing planning fields. This is UX only — the same
 * rule is enforced server-side, unconditionally, by dp_change_planning_required
 * and dp_change_emergency_governance (data-policies.now.ts), which cannot
 * be bypassed by disabling this script or submitting via the Table API.
 */
function onSubmit() {
    var type = g_form.getValue('type');
    if (type !== 'normal' && type !== 'emergency') {
        return true;
    }

    var missing = [];
    if (!g_form.getValue('implementation_plan')) missing.push('Implementation Plan');
    if (!g_form.getValue('backout_plan')) missing.push('Backout Plan');
    if (!g_form.getValue('impact_assessment')) missing.push('Impact Assessment');

    if (type === 'emergency') {
        if (!g_form.getValue('risk')) missing.push('Risk');
        if (g_form.getValue('cab_required') !== 'true') missing.push('CAB Required (must be checked for Emergency changes)');
    }

    if (missing.length > 0) {
        g_form.addErrorMessage('Please complete before submitting: ' + missing.join(', '));
        return false;
    }

    return true;
}
