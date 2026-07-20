/**
 * ApprovalEngine
 * Multi-level, sequential approval workflow logic for
 * x_1980074_enterpri_approval, consumed by service requests and change
 * requests. document_id is a string (not a true reference — an approval can
 * point at more than one target table depending on request_type; see
 * docs/ER-DIAGRAM.md).
 *
 * accessibleFrom: package_private (see script-includes.now.ts) — server-only.
 */
var ApprovalEngine = Class.create();
ApprovalEngine.prototype = {
    initialize: function() {
    },

    /**
     * Create the next approval level for a document.
     * @param {string} recordSysId - sys_id of the document being approved
     * @param {string} approverSysId - sys_id of sys_user
     * @param {string} approvalType - request_type choice (incident/problem/change/service_request/general)
     * @returns {string} sys_id of the created approval record, or '' on failure
     */
    createApproval: function(recordSysId, approverSysId, approvalType) {
        if (!recordSysId || !approverSysId || !approvalType) {
            return '';
        }
        var existing = new GlideAggregate('x_1980074_enterpri_approval');
        existing.addAggregate('COUNT');
        existing.addQuery('document_id', recordSysId);
        existing.query();
        var level = 1;
        if (existing.next()) {
            level = (parseInt(existing.getAggregate('COUNT'), 10) || 0) + 1;
        }

        var gr = new GlideRecord('x_1980074_enterpri_approval');
        gr.initialize();
        gr.setValue('document_id', recordSysId);
        gr.setValue('approver', approverSysId);
        gr.setValue('request_type', approvalType);
        gr.setValue('status', 'pending');
        gr.setValue('level', level);
        var dueDate = new GlideDateTime();
        dueDate.addDaysLocalTime(3);
        gr.setValue('due_date', dueDate.getValue());
        return gr.insert() ? gr.getUniqueValue() : '';
    },

    /**
     * Process an approver's response and, if this was the deciding level,
     * roll the outcome up to the parent Service Request's approval_status.
     * @param {string} approvalSysId
     * @param {string} response - 'approved' | 'rejected'
     * @returns {boolean}
     */
    processApprovalResponse: function(approvalSysId, response) {
        if (!approvalSysId || (response !== 'approved' && response !== 'rejected')) {
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_approval');
        if (!gr.get(approvalSysId)) {
            return false;
        }
        if (gr.getValue('status') !== 'pending') {
            return false;
        }
        gr.setValue('status', response);
        if (response === 'approved') {
            gr.setValue('approved_date', new GlideDateTime().getValue());
        }
        if (!gr.update()) {
            return false;
        }

        var documentId = gr.getValue('document_id');

        if (response === 'rejected') {
            this.cancelPendingApprovals(documentId);
            this._updateServiceRequestApprovalStatus(documentId, 'rejected');
            return true;
        }

        var remaining = new GlideAggregate('x_1980074_enterpri_approval');
        remaining.addAggregate('COUNT');
        remaining.addQuery('document_id', documentId);
        remaining.addQuery('status', 'pending');
        remaining.query();
        var pendingCount = 0;
        if (remaining.next()) {
            pendingCount = parseInt(remaining.getAggregate('COUNT'), 10) || 0;
        }
        if (pendingCount === 0) {
            this._updateServiceRequestApprovalStatus(documentId, 'approved');
        }
        return true;
    },

    /**
     * If the approved/rejected document is a Service Request, roll the
     * outcome up to its approval_status field. No-op for other request types
     * since only Service Request currently models an approval_status field.
     * @private
     */
    _updateServiceRequestApprovalStatus: function(documentId, outcome) {
        var svcReq = new GlideRecord('x_1980074_enterpri_svc_req');
        if (svcReq.get(documentId)) {
            svcReq.setValue('approval_status', outcome);
            svcReq.update();
        }
    },

    /**
     * Retrieve the ordered approval chain (all levels) for a document.
     * @param {string} recordSysId
     * @returns {Array<Object>} approval records ordered by level, capped at 50
     */
    getApprovalChain: function(recordSysId) {
        var chain = [];
        if (!recordSysId) {
            return chain;
        }
        var gr = new GlideRecord('x_1980074_enterpri_approval');
        gr.addQuery('document_id', recordSysId);
        gr.orderBy('level');
        gr.setLimit(50);
        gr.query();
        while (gr.next()) {
            chain.push({
                sys_id: gr.getUniqueValue(),
                level: gr.getValue('level'),
                approver: gr.getValue('approver'),
                status: gr.getValue('status'),
                due_date: gr.getValue('due_date')
            });
        }
        return chain;
    },

    /**
     * Escalate an overdue pending approval: push the due date out and
     * reassign to the current approver's manager, if one is on file.
     * @param {string} approvalSysId
     * @returns {boolean}
     */
    escalateApproval: function(approvalSysId) {
        if (!approvalSysId) {
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_approval');
        if (!gr.get(approvalSysId)) {
            return false;
        }
        if (gr.getValue('status') !== 'pending') {
            return false;
        }

        var approverSysId = gr.getValue('approver');
        if (approverSysId) {
            var approver = new GlideRecord('sys_user');
            if (approver.get(approverSysId) && approver.getValue('manager')) {
                gr.setValue('approver', approver.getValue('manager'));
            }
        }
        var newDueDate = new GlideDateTime();
        newDueDate.addDaysLocalTime(2);
        gr.setValue('due_date', newDueDate.getValue());
        var existingComments = gr.getValue('comments');
        gr.setValue('comments', (existingComments ? existingComments + '\n' : '') + 'Approval escalated after missing its due date.');
        return gr.update() ? true : false;
    },

    /**
     * Cancel all pending approvals for a document in one bulk update.
     * @param {string} recordSysId
     * @returns {boolean}
     */
    cancelPendingApprovals: function(recordSysId) {
        if (!recordSysId) {
            return false;
        }
        var gr = new GlideRecord('x_1980074_enterpri_approval');
        gr.addQuery('document_id', recordSysId);
        gr.addQuery('status', 'pending');
        gr.query();
        gr.setValue('status', 'cancelled');
        gr.updateMultiple();
        return true;
    },

    type: 'ApprovalEngine'
};
