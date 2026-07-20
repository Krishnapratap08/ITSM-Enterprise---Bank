/**
 * CatalogFulfillment
 * Service request fulfillment logic for x_1980074_enterpri_svc_req.
 *
 * Note: the schema has no dedicated "fulfillment task" child table — this
 * was a deliberate scope decision (see docs/FUTURE_IMPROVEMENTS.md) rather
 * than an oversight, so fulfillment progress is tracked directly on the
 * Service Request's own inherited `state`/`work_notes` fields. If per-task
 * granularity (multiple parallel fulfillment steps per request) is needed
 * later, add a proper child table rather than overloading this one further.
 *
 * accessibleFrom: package_private (see script-includes.now.ts) — server-only.
 */
var CatalogFulfillment = Class.create();
CatalogFulfillment.prototype = {
    initialize: function() {
    },

    /**
     * Begin fulfillment for a submitted, approved service request.
     * @param {string} requestItemSysId - sys_id of x_1980074_enterpri_svc_req
     * @returns {boolean}
     */
    fulfillRequest: function(requestItemSysId) {
        if (!requestItemSysId) {
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_svc_req');
        if (!gr.get(requestItemSysId)) {
            return false;
        }
        var approvalStatus = gr.getValue('approval_status');
        if (approvalStatus !== 'approved' && approvalStatus !== 'not_required') {
            gs.warn('CatalogFulfillment.fulfillRequest: request ' + requestItemSysId + ' is not eligible for fulfillment (approval_status=' + approvalStatus + ')');
            return false;
        }
        this.createFulfillmentTask(requestItemSysId, null);
        gr.setValue('state', '2');
        gr.work_notes = 'Fulfillment started.';
        return gr.update() ? true : false;
    },

    /**
     * Route a service request to an assignment group (defaults to the
     * ordered catalog item's fulfillment_group when none is supplied).
     * @param {string} requestItemSysId
     * @param {string} [assignmentGroup] - sys_id of x_1980074_enterpri_asgn_grp
     * @returns {boolean}
     */
    createFulfillmentTask: function(requestItemSysId, assignmentGroup) {
        if (!requestItemSysId) {
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_svc_req');
        if (!gr.get(requestItemSysId)) {
            return false;
        }

        var groupSysId = assignmentGroup;
        if (!groupSysId && gr.getValue('catalog_item')) {
            var catItem = new GlideRecord('x_1980074_enterpri_cat_item');
            if (catItem.get(gr.getValue('catalog_item'))) {
                groupSysId = catItem.getValue('fulfillment_group');
            }
        }
        if (!groupSysId) {
            return false;
        }

        var itsmUtils = new ITSMUtils();
        var nativeGroupSysId = itsmUtils.resolveNativeGroupSysId(groupSysId);
        if (!nativeGroupSysId) {
            return false;
        }
        gr.setValue('assignment_group', nativeGroupSysId);
        return gr.update() ? true : false;
    },

    /**
     * Check current fulfillment progress for a request.
     * @param {string} requestItemSysId
     * @returns {string} 'not_found' | 'pending_approval' | 'in_progress' | 'complete'
     */
    checkFulfillmentStatus: function(requestItemSysId) {
        if (!requestItemSysId) {
            return 'not_found';
        }
        var gr = new GlideRecord('x_1980074_enterpri_svc_req');
        if (!gr.get(requestItemSysId)) {
            return 'not_found';
        }
        var approvalStatus = gr.getValue('approval_status');
        if (approvalStatus === 'pending') {
            return 'pending_approval';
        }
        var state = gr.getValue('state');
        if (state === '6' || state === '7') {
            return 'complete';
        }
        return 'in_progress';
    },

    /**
     * Close a fully-fulfilled service request and notify the requester.
     * @param {string} requestItemSysId
     * @returns {boolean}
     */
    closeFulfilledRequest: function(requestItemSysId) {
        if (!requestItemSysId) {
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_svc_req');
        if (!gr.get(requestItemSysId)) {
            return false;
        }
        gr.setValue('state', '7');
        gr.work_notes = 'Request fulfilled and closed.';
        if (!gr.update()) {
            return false;
        }
        this.notifyRequester(requestItemSysId, 'Your service request has been fulfilled and closed.');
        return true;
    },

    /**
     * Notify the requester (requested_for) about a fulfillment update.
     * @param {string} requestItemSysId
     * @param {string} message
     * @returns {boolean}
     */
    notifyRequester: function(requestItemSysId, message) {
        if (!requestItemSysId || !message) {
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_svc_req');
        if (!gr.get(requestItemSysId) || !gr.getValue('requested_for')) {
            return false;
        }
        var notificationHelper = new NotificationHelper();
        return notificationHelper.sendBulkNotification(
            [gr.getValue('requested_for')],
            'Update on your service request ' + gr.getValue('number'),
            message
        );
    },

    type: 'CatalogFulfillment'
};
