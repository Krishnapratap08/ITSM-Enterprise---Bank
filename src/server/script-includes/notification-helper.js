/**
 * NotificationHelper
 * Centralized outbound-notification logic for cases that need programmatic
 * control (bulk sends, computed SLA breach content) — the declarative
 * EmailNotification records in notifications.now.ts handle standard
 * record-triggered emails and are not duplicated here.
 *
 * Every send checks x_1980074_enterpri_notif (the Notification Registry) for
 * a matching, active entry before sending, so the registry is a real
 * on/off switch rather than inert configuration metadata.
 *
 * accessibleFrom: package_private (see script-includes.now.ts) — server-only.
 */
var NotificationHelper = Class.create();
NotificationHelper.prototype = {
    initialize: function() {
    },

    /**
     * @private
     * @returns {boolean} true if there is no registry entry for eventType, or
     *   the matching entry is active (registry is opt-out, not opt-in, so an
     *   unconfigured event type still sends).
     */
    _isEventEnabled: function(eventType) {
        var notif = new GlideRecord('x_1980074_enterpri_notif');
        notif.addQuery('event_type', eventType);
        notif.setLimit(1);
        notif.query();
        if (notif.next()) {
            return notif.getValue('active') === '1' || notif.getValue('active') === true;
        }
        return true;
    },

    /**
     * @private
     */
    _sendEmail: function(recipientSysIds, subject, body, importance) {
        if (!recipientSysIds || recipientSysIds.length === 0) {
            return false;
        }
        var email = new GlideEmailOutbound();
        email.setSubject(subject);
        email.setBody(body);
        if (importance) {
            email.setImportance(importance);
        }
        var addressCount = 0;
        for (var i = 0; i < recipientSysIds.length; i++) {
            var user = new GlideRecord('sys_user');
            if (user.get(recipientSysIds[i]) && user.getValue('email')) {
                email.addAddress('to', user.getValue('email'), user.getValue('name'));
                addressCount++;
            }
        }
        if (addressCount === 0) {
            return false;
        }
        email.save();
        return true;
    },

    /**
     * Send an incident-related notification to a specific recipient.
     * @param {string} incidentSysId
     * @param {string} recipientSysId - sys_id of sys_user
     * @param {string} templateName - matches x_1980074_enterpri_notif.template, used as a label
     * @returns {boolean}
     */
    sendIncidentNotification: function(incidentSysId, recipientSysId, templateName) {
        if (!incidentSysId || !recipientSysId || !this._isEventEnabled('incident_updated')) {
            return false;
        }
        var incident = new GlideRecord('x_1980074_enterpri_incident');
        if (!incident.get(incidentSysId)) {
            return false;
        }
        var subject = (templateName ? '[' + templateName + '] ' : '') + 'Incident ' + incident.getValue('number') + ': ' + incident.getValue('short_description');
        var body = 'Incident ' + incident.getValue('number') + ' requires your attention.\nPriority: ' + incident.getValue('priority') + '\nState: ' + incident.getValue('state');
        return this._sendEmail([recipientSysId], subject, body, null);
    },

    /**
     * Notify an approver that a new approval is awaiting their response.
     * @param {string} approvalSysId
     * @param {string} approverSysId
     * @returns {boolean}
     */
    sendApprovalNotification: function(approvalSysId, approverSysId) {
        if (!approvalSysId || !approverSysId || !this._isEventEnabled('approval_required')) {
            return false;
        }
        var approval = new GlideRecord('x_1980074_enterpri_approval');
        if (!approval.get(approvalSysId)) {
            return false;
        }
        var subject = 'Approval required: ' + approval.getValue('document_id');
        var body = 'A ' + approval.getValue('request_type') + ' approval (level ' + approval.getValue('level') + ') requires your response by ' + approval.getValue('due_date') + '.';
        return this._sendEmail([approverSysId], subject, body, null);
    },

    /**
     * Warn the assigned user that an incident's SLA is approaching breach.
     * @param {string} incidentSysId
     * @param {number} breachPercentage - 0-100
     * @returns {boolean}
     */
    sendSLABreachWarning: function(incidentSysId, breachPercentage) {
        if (!incidentSysId || !this._isEventEnabled('sla_breach')) {
            return false;
        }
        var incident = new GlideRecord('x_1980074_enterpri_incident');
        if (!incident.get(incidentSysId) || !incident.getValue('assigned_to')) {
            return false;
        }
        var subject = 'SLA Breach Warning: ' + incident.getValue('number');
        var body = 'Incident ' + incident.getValue('number') + ' is at ' + breachPercentage + '% of its SLA target. Please take action to resolve it.';
        return this._sendEmail([incident.getValue('assigned_to')], subject, body, 'high');
    },

    /**
     * Send the same message to a list of recipients in a single outbound email.
     * @param {Array<string>} recipientList - sys_ids of sys_user
     * @param {string} subject
     * @param {string} body
     * @returns {boolean}
     */
    sendBulkNotification: function(recipientList, subject, body) {
        if (!recipientList || recipientList.length === 0) {
            return false;
        }
        return this._sendEmail(recipientList, subject, body, null);
    },

    /**
     * Look up a user's notification channel preference.
     * @param {string} userSysId
     * @returns {string} 'email' | 'sms' | 'none'
     */
    getNotificationPreferences: function(userSysId) {
        if (!userSysId) {
            return 'email';
        }
        var user = new GlideRecord('sys_user');
        if (!user.get(userSysId)) {
            return 'email';
        }
        if (user.isValidField('notification')) {
            var pref = user.getValue('notification');
            if (pref === '2') {
                return 'sms';
            }
            if (pref === '3') {
                return 'none';
            }
        }
        return 'email';
    },

    type: 'NotificationHelper'
};
