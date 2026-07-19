import '@servicenow/sdk/global';
import { DataPolicy } from '@servicenow/sdk/core';

// =============================================================================
// Data Policies (sys_data_policy2)
// =============================================================================
// Data Policies enforce mandatory/read-only rules server-side — across forms,
// imports, Table API calls, and integrations — and cannot be bypassed the way
// a client-side UI Policy can. They are the "Data Security" layer that backs
// up the UI Policies in ui-policies.now.ts: UI Policies give users a good
// experience (hide/show, client-side messages); Data Policies guarantee the
// same rule holds even when a record is created or updated through the REST
// Table API, an import set, or a script, which matters for a banking ITSM
// application where resolution records and change governance fields are
// part of the audit trail.
//
// Each policy below mirrors a real governance requirement rather than a
// generic placeholder, so the intent is unambiguous when logic is added
// later. No scripted conditions are used — every rule is field/state driven.
// =============================================================================

// -----------------------------------------------------------------------------
// Incident: resolution fields required before a record can carry state=Resolved
// -----------------------------------------------------------------------------
export const dpIncidentResolutionRequired = DataPolicy({
    $id: Now.ID['dp_incident_resolution_required'],
    table: 'x_1980074_enterpri_incident',
    shortDescription: 'Require resolution code and notes when incident is Resolved',
    conditions: 'state=6',
    rules: {
        resolution_code: {
            $id: Now.ID['dp_incident_resolution_required_resolution_code_rule'],
            mandatory: true,
        },
        resolution_notes: {
            $id: Now.ID['dp_incident_resolution_required_resolution_notes_rule'],
            mandatory: true,
        },
    },
});

// -----------------------------------------------------------------------------
// Incident: protect the resolution record once an incident is Closed
// -----------------------------------------------------------------------------
export const dpIncidentClosedProtection = DataPolicy({
    $id: Now.ID['dp_incident_closed_protection'],
    table: 'x_1980074_enterpri_incident',
    shortDescription: 'Lock resolution fields once incident is Closed',
    conditions: 'state=7',
    rules: {
        resolution_code: {
            $id: Now.ID['dp_incident_closed_protection_resolution_code_rule'],
            readOnly: true,
        },
        resolution_notes: {
            $id: Now.ID['dp_incident_closed_protection_resolution_notes_rule'],
            readOnly: true,
        },
        resolved_by: {
            $id: Now.ID['dp_incident_closed_protection_resolved_by_rule'],
            readOnly: true,
        },
    },
});

// -----------------------------------------------------------------------------
// Change: planning artifacts required for anything riskier than a Standard change
// -----------------------------------------------------------------------------
export const dpChangePlanningRequired = DataPolicy({
    $id: Now.ID['dp_change_planning_required'],
    table: 'x_1980074_enterpri_change',
    shortDescription: 'Require implementation, backout, and impact plans for Normal/Emergency changes',
    conditions: 'type=normal^ORtype=emergency',
    rules: {
        implementation_plan: {
            $id: Now.ID['dp_change_planning_required_implementation_plan_rule'],
            mandatory: true,
        },
        backout_plan: {
            $id: Now.ID['dp_change_planning_required_backout_plan_rule'],
            mandatory: true,
        },
        impact_assessment: {
            $id: Now.ID['dp_change_planning_required_impact_assessment_rule'],
            mandatory: true,
        },
    },
});

// -----------------------------------------------------------------------------
// Change: emergency governance — risk assessed and CAB flag can't be skipped
// -----------------------------------------------------------------------------
export const dpChangeEmergencyGovernance = DataPolicy({
    $id: Now.ID['dp_change_emergency_governance'],
    table: 'x_1980074_enterpri_change',
    shortDescription: 'Require risk assessment and CAB flag on Emergency changes',
    conditions: 'type=emergency',
    rules: {
        risk: {
            $id: Now.ID['dp_change_emergency_governance_risk_rule'],
            mandatory: true,
        },
        cab_required: {
            $id: Now.ID['dp_change_emergency_governance_cab_required_rule'],
            mandatory: true,
        },
    },
});

// -----------------------------------------------------------------------------
// Service Request: delivery address required once a catalog item is selected
// -----------------------------------------------------------------------------
export const dpServiceRequestDeliveryRequired = DataPolicy({
    $id: Now.ID['dp_svc_req_delivery_required'],
    table: 'x_1980074_enterpri_svc_req',
    shortDescription: 'Require delivery address once a catalog item is selected',
    conditions: 'catalog_itemISNOTEMPTY',
    rules: {
        delivery_address: {
            $id: Now.ID['dp_svc_req_delivery_required_delivery_address_rule'],
            mandatory: true,
        },
    },
});

// -----------------------------------------------------------------------------
// Approval: a rejection must carry a justification (audit/compliance trail)
// -----------------------------------------------------------------------------
export const dpApprovalRejectionJustification = DataPolicy({
    $id: Now.ID['dp_approval_rejection_justification'],
    table: 'x_1980074_enterpri_approval',
    shortDescription: 'Require comments when an approval is Rejected',
    conditions: 'status=rejected',
    rules: {
        comments: {
            $id: Now.ID['dp_approval_rejection_justification_comments_rule'],
            mandatory: true,
        },
    },
});

// -----------------------------------------------------------------------------
// Employee: lock reporting-line fields once a record is Terminated
// -----------------------------------------------------------------------------
export const dpEmployeeTerminatedLockdown = DataPolicy({
    $id: Now.ID['dp_employee_terminated_lockdown'],
    table: 'x_1980074_enterpri_employee',
    shortDescription: 'Prevent reassignment of manager/department on Terminated employee records',
    conditions: 'status=terminated',
    rules: {
        manager: {
            $id: Now.ID['dp_employee_terminated_lockdown_manager_rule'],
            readOnly: true,
        },
        department: {
            $id: Now.ID['dp_employee_terminated_lockdown_department_rule'],
            readOnly: true,
        },
    },
});
