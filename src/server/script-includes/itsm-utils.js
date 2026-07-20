/**
 * ITSMUtils
 * General-purpose, stateless utility functions shared across the banking ITSM
 * application (priority formatting, business-hours checks, ticket numbering,
 * assignment-group counts, and native/custom group resolution). Kept side-effect
 * free (except generateTicketNumber's randomness) so it is safe to call from
 * Business Rules, other Script Includes, and Flow Designer scripts.
 *
 * accessibleFrom: package_private (see script-includes.now.ts) — this Script
 * Include is server-only and is NOT exposed to the client.
 */
var ITSMUtils = Class.create();
ITSMUtils.prototype = {
    initialize: function() {
    },

    /**
     * Count active (non-closed, non-cancelled) incidents for a native
     * assignment group (sys_user_group sys_id — the value actually stored in
     * incident.assignment_group).
     * @param {string} assignmentGroup - sys_id of sys_user_group
     * @returns {number} active incident count
     */
    getActiveIncidentCount: function(assignmentGroup) {
        if (!assignmentGroup) {
            return 0;
        }
        var ga = new GlideAggregate('x_1980074_enterpri_incident');
        ga.addAggregate('COUNT');
        ga.addQuery('assignment_group', assignmentGroup);
        ga.addQuery('state', 'NOT IN', '6,7,8');
        ga.query();
        if (ga.next()) {
            return parseInt(ga.getAggregate('COUNT'), 10) || 0;
        }
        return 0;
    },

    /**
     * Format a raw priority choice value (task table, values 1-5) into its
     * configured display label by looking up sys_choice rather than
     * hardcoding a map.
     * @param {string} priorityValue - stored choice value, e.g. '1'
     * @returns {string} formatted label, e.g. '1 - Critical'
     */
    formatPriority: function(priorityValue) {
        if (!priorityValue) {
            return '';
        }
        var choice = new GlideRecord('sys_choice');
        choice.addQuery('name', 'task');
        choice.addQuery('element', 'priority');
        choice.addQuery('value', priorityValue);
        choice.addQuery('language', 'en');
        choice.setLimit(1);
        choice.query();
        if (choice.next()) {
            return choice.getValue('label');
        }
        return priorityValue;
    },

    /**
     * Whether "now" falls within standard business hours (Mon-Fri, 09:00-17:00
     * instance local time).
     * @returns {boolean}
     */
    isBusinessHours: function() {
        var gdt = new GlideDateTime();
        var dayOfWeek = gdt.getDayOfWeekLocalTime();
        if (dayOfWeek > 5) {
            return false;
        }
        var localTime = gdt.getLocalTime().toString();
        var hour = parseInt(localTime.split(':')[0], 10);
        return hour >= 9 && hour < 17;
    },

    /**
     * Generate a formatted ticket number for numbering schemes outside the
     * standard record auto-number already configured on INC/CHG/PRB/REQ
     * (e.g. approval batch IDs).
     * @param {string} prefix - e.g. 'APR'
     * @returns {string} formatted number, e.g. 'APR-20260720-04821'
     */
    generateTicketNumber: function(prefix) {
        var p = prefix || 'TCK';
        var gdt = new GlideDateTime();
        var datePart = gdt.getLocalDate().toString().replace(/-/g, '');
        var randomPart = '' + Math.floor(Math.random() * 90000 + 10000);
        return p + '-' + datePart + '-' + randomPart;
    },

    /**
     * Resolve a custom Assignment Group (x_1980074_enterpri_asgn_grp) sys_id
     * to the native sys_user_group sys_id with a matching name, so callers
     * can populate the inherited task.assignment_group field (which
     * references sys_user_group, not the custom table — see
     * docs/ER-DIAGRAM.md "Known architectural gap"). Requires group names to
     * be kept in sync between the two tables.
     * @param {string} bankingGroupSysId - sys_id of x_1980074_enterpri_asgn_grp
     * @returns {string} sys_id of the matching sys_user_group, or '' if none found
     */
    resolveNativeGroupSysId: function(bankingGroupSysId) {
        if (!bankingGroupSysId) {
            return '';
        }
        var bankingGroup = new GlideRecord('x_1980074_enterpri_asgn_grp');
        if (!bankingGroup.get(bankingGroupSysId)) {
            return '';
        }
        var nativeGroup = new GlideRecord('sys_user_group');
        nativeGroup.addQuery('name', bankingGroup.getValue('name'));
        nativeGroup.setLimit(1);
        nativeGroup.query();
        if (nativeGroup.next()) {
            return nativeGroup.getUniqueValue();
        }
        gs.warn('ITSMUtils.resolveNativeGroupSysId: no sys_user_group found named "' + bankingGroup.getValue('name') + '" - create a matching native group or rename one to match');
        return '';
    },

    type: 'ITSMUtils'
};
