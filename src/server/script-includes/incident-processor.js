/**
 * IncidentProcessor
 * Incident lifecycle operations (create, escalate, resolve, reopen, assign)
 * for x_1980074_enterpri_incident. The single place that mutates incident
 * lifecycle state, so callers don't duplicate GlideRecord logic.
 *
 * accessibleFrom: package_private (see script-includes.now.ts) — server-only.
 */
var IncidentProcessor = Class.create();
IncidentProcessor.prototype = {
    initialize: function() {
    },

    /**
     * Create a new incident from a data payload.
     * @param {Object} data - field values (caller, category, short_description, ...)
     * @returns {string} sys_id of the created incident, or '' if creation failed
     */
    createIncident: function(data) {
        if (!data || !data.short_description) {
            return '';
        }
        var gr = new GlideRecord('x_1980074_enterpri_incident');
        gr.initialize();
        if (data.caller) {
            gr.setValue('caller', data.caller);
        }
        if (data.category) {
            gr.setValue('category', data.category);
        }
        if (data.subcategory) {
            gr.setValue('subcategory', data.subcategory);
        }
        gr.setValue('short_description', data.short_description);
        if (data.description) {
            gr.setValue('description', data.description);
        }
        if (data.impact) {
            gr.setValue('impact', data.impact);
        }
        if (data.urgency) {
            gr.setValue('urgency', data.urgency);
        }
        return gr.insert() ? gr.getUniqueValue() : '';
    },

    /**
     * Escalate an incident: raise impact/urgency/priority a step, add a work
     * note, and reroute to the assignment group's configured escalation
     * group (x_1980074_enterpri_asgn_grp.escalation_group), if any.
     * @param {string} incidentSysId
     * @returns {boolean} true if the escalation was applied
     */
    escalateIncident: function(incidentSysId) {
        if (!incidentSysId) {
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_incident');
        if (!gr.get(incidentSysId)) {
            return false;
        }

        var impact = parseInt(gr.getValue('impact'), 10) || 3;
        var urgency = parseInt(gr.getValue('urgency'), 10) || 3;
        if (impact > 1) {
            gr.setValue('impact', String(impact - 1));
        }
        if (urgency > 1) {
            gr.setValue('urgency', String(urgency - 1));
        }
        gr.setValue('priority', '1');
        gr.work_notes = 'Incident escalated by IncidentProcessor.escalateIncident().';

        var currentGroupSysId = gr.getValue('assignment_group');
        if (currentGroupSysId) {
            var nativeGroup = new GlideRecord('sys_user_group');
            if (nativeGroup.get(currentGroupSysId)) {
                var bankingGroup = new GlideRecord('x_1980074_enterpri_asgn_grp');
                bankingGroup.addQuery('name', nativeGroup.getValue('name'));
                bankingGroup.setLimit(1);
                bankingGroup.query();
                if (bankingGroup.next() && bankingGroup.getValue('escalation_group')) {
                    var itsmUtils = new ITSMUtils();
                    var escalationNativeSysId = itsmUtils.resolveNativeGroupSysId(bankingGroup.getValue('escalation_group'));
                    if (escalationNativeSysId) {
                        gr.setValue('assignment_group', escalationNativeSysId);
                    }
                }
            }
        }

        return gr.update() ? true : false;
    },

    /**
     * Resolve an incident with a resolution code and notes.
     * @param {string} incidentSysId
     * @param {string} resolutionCode - must match a choice on resolution_code
     * @param {string} resolutionNotes
     * @returns {boolean}
     */
    resolveIncident: function(incidentSysId, resolutionCode, resolutionNotes) {
        if (!incidentSysId || !resolutionCode || !resolutionNotes) {
            return false;
        }
        var validCodes = ['solved', 'workaround', 'duplicate', 'not_reproducible', 'closed_by_caller'];
        if (validCodes.indexOf(resolutionCode) === -1) {
            gs.warn('IncidentProcessor.resolveIncident: invalid resolution_code "' + resolutionCode + '"');
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_incident');
        if (!gr.get(incidentSysId)) {
            return false;
        }
        gr.setValue('resolution_code', resolutionCode);
        gr.setValue('resolution_notes', resolutionNotes);
        gr.setValue('resolved_by', gs.getUserID());
        gr.setValue('resolved_at', new GlideDateTime().getValue());
        gr.setValue('state', '6');
        return gr.update() ? true : false;
    },

    /**
     * Reopen a previously resolved/closed incident: clears the resolution
     * record (Data Policy only requires it while state=Resolved/Closed) and
     * logs the reopen reason to work notes.
     * @param {string} incidentSysId
     * @param {string} reason
     * @returns {boolean}
     */
    reopenIncident: function(incidentSysId, reason) {
        if (!incidentSysId || !reason) {
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_incident');
        if (!gr.get(incidentSysId)) {
            return false;
        }
        gr.setValue('state', '2');
        gr.setValue('resolution_code', '');
        gr.setValue('resolution_notes', '');
        gr.setValue('resolved_at', '');
        gr.work_notes = 'Incident reopened: ' + reason;
        return gr.update() ? true : false;
    },

    /**
     * Reassign an incident to a different assignment group.
     * @param {string} incidentSysId
     * @param {string} groupSysId - sys_id of x_1980074_enterpri_asgn_grp
     * @returns {boolean}
     */
    assignToGroup: function(incidentSysId, groupSysId) {
        if (!incidentSysId || !groupSysId) {
            return false;
        }
        var itsmUtils = new ITSMUtils();
        var nativeGroupSysId = itsmUtils.resolveNativeGroupSysId(groupSysId);
        if (!nativeGroupSysId) {
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_incident');
        if (!gr.get(incidentSysId)) {
            return false;
        }
        gr.setValue('assignment_group', nativeGroupSysId);
        gr.setWorkflow(false);
        return gr.update() ? true : false;
    },

    type: 'IncidentProcessor'
};
