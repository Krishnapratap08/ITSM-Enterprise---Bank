/**
 * SLACalculator
 * Response/resolution time calculation and breach detection against
 * x_1980074_enterpri_sla definitions (matched by target_type + priority),
 * applied to incidents.
 *
 * accessibleFrom: package_private (see script-includes.now.ts) — server-only.
 */
var SLACalculator = Class.create();
SLACalculator.prototype = {
    initialize: function() {
    },

    /**
     * @private
     * @returns {GlideRecord|null} the active SLA definition matching this
     *   incident's priority, or null if none is configured
     */
    _getMatchingSlaDefinition: function(incident) {
        var sla = new GlideRecord('x_1980074_enterpri_sla');
        sla.addQuery('target_type', 'incident');
        sla.addQuery('priority', incident.getValue('priority'));
        sla.addQuery('active', true);
        sla.setLimit(1);
        sla.query();
        return sla.next() ? sla : null;
    },

    /**
     * Elapsed time since the incident was created (seconds).
     * @param {string} incidentSysId
     * @returns {number} elapsed seconds, or 0 if the incident doesn't exist
     */
    calculateResponseTime: function(incidentSysId) {
        var gr = new GlideRecord('x_1980074_enterpri_incident');
        if (!gr.get(incidentSysId)) {
            return 0;
        }
        var created = new GlideDateTime(gr.getValue('sys_created_on'));
        var now = new GlideDateTime();
        return Math.round((now.getNumericValue() - created.getNumericValue()) / 1000);
    },

    /**
     * Elapsed time from creation to resolution (or to now, if unresolved).
     * @param {string} incidentSysId
     * @returns {number} elapsed seconds
     */
    calculateResolutionTime: function(incidentSysId) {
        var gr = new GlideRecord('x_1980074_enterpri_incident');
        if (!gr.get(incidentSysId)) {
            return 0;
        }
        var created = new GlideDateTime(gr.getValue('sys_created_on'));
        var end = gr.getValue('resolved_at') ? new GlideDateTime(gr.getValue('resolved_at')) : new GlideDateTime();
        return Math.round((end.getNumericValue() - created.getNumericValue()) / 1000);
    },

    /**
     * Whether an incident has breached its matching SLA's resolution_time target.
     * @param {string} incidentSysId
     * @returns {boolean}
     */
    checkSLABreach: function(incidentSysId) {
        return this.getBreachPercentage(incidentSysId) >= 100;
    },

    /**
     * How close an incident is to breaching its SLA resolution target.
     * @param {string} incidentSysId
     * @returns {number} 0-999 (percentage; uncapped above 100 to show over-breach severity)
     */
    getBreachPercentage: function(incidentSysId) {
        var gr = new GlideRecord('x_1980074_enterpri_incident');
        if (!gr.get(incidentSysId)) {
            return 0;
        }
        var sla = this._getMatchingSlaDefinition(gr);
        if (!sla) {
            return 0;
        }
        var targetSeconds = sla.resolution_time.dateNumericValue() / 1000;
        if (!targetSeconds) {
            return 0;
        }
        var elapsedSeconds = this.calculateResolutionTime(incidentSysId);
        var pct = Math.round((elapsedSeconds / targetSeconds) * 100);
        return pct > 999 ? 999 : pct;
    },

    /**
     * Pause the SLA clock on a native task_sla record (used when the native
     * SLA engine has been separately configured against these tables — the
     * x_1980074_enterpri_sla table stores target thresholds only, it does
     * not run its own timer).
     * @param {string} taskSlaSysId - sys_id of a task_sla record
     * @returns {boolean}
     */
    pauseSLA: function(taskSlaSysId) {
        if (!taskSlaSysId) {
            return false;
        }
        var taskSla = new GlideRecord('task_sla');
        if (!taskSla.get(taskSlaSysId)) {
            return false;
        }
        if (!taskSla.isValidField('pause_timer')) {
            return false;
        }
        taskSla.setValue('pause_timer', true);
        return taskSla.update() ? true : false;
    },

    type: 'SLACalculator'
};
