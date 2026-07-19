import '@servicenow/sdk/global';
import { BusinessRule } from '@servicenow/sdk/core';
import { setIncidentDefaults } from '../../server/business-rules/set-incident-defaults';
import { calculateSla } from '../../server/business-rules/calculate-sla';
import { cascadeChangeState } from '../../server/business-rules/cascade-change-state';
import { autoCloseIncidents } from '../../server/business-rules/auto-close-incidents';
import { validateApproval } from '../../server/business-rules/validate-approval';
import { updateKbVersion } from '../../server/business-rules/update-kb-version';

// Set Incident Defaults - before insert on incident table
BusinessRule({
    $id: Now.ID['br_set_incident_defaults'],
    name: 'Set Incident Defaults',
    table: 'x_1980074_enterpri_incident',
    when: 'before',
    action: ['insert'],
    order: 100,
    active: true,
    description: 'Sets default values for new incidents including priority, state, and assignment group based on category',
    script: setIncidentDefaults,
});

// Calculate SLA on Priority Change - after update on incident table
BusinessRule({
    $id: Now.ID['br_calculate_sla_priority'],
    name: 'Calculate SLA on Priority Change',
    table: 'x_1980074_enterpri_incident',
    when: 'after',
    action: ['update'],
    order: 200,
    active: true,
    description: 'Recalculates SLA targets when incident priority is changed',
    script: calculateSla,
});

// Cascade Change State - after update on change table
BusinessRule({
    $id: Now.ID['br_cascade_change_state'],
    name: 'Cascade Change State',
    table: 'x_1980074_enterpri_change',
    when: 'after',
    action: ['update'],
    order: 100,
    active: true,
    description: 'Cascades change request state updates to related tasks and approvals',
    script: cascadeChangeState,
});

// Auto Close Resolved Incidents - after update on incident table
BusinessRule({
    $id: Now.ID['br_auto_close_incidents'],
    name: 'Auto Close Resolved Incidents',
    table: 'x_1980074_enterpri_incident',
    when: 'after',
    action: ['update'],
    order: 300,
    active: true,
    description: 'Automatically closes incidents that have been in resolved state for the configured duration',
    script: autoCloseIncidents,
});

// Validate Approval Required - before insert on service request table
BusinessRule({
    $id: Now.ID['br_validate_approval'],
    name: 'Validate Approval Required',
    table: 'x_1980074_enterpri_svc_req',
    when: 'before',
    action: ['insert'],
    order: 100,
    active: true,
    description: 'Validates whether approval is required based on catalog item cost and risk level',
    script: validateApproval,
});

// Update Knowledge Article Version - before update on KB table
BusinessRule({
    $id: Now.ID['br_update_kb_version'],
    name: 'Update Knowledge Article Version',
    table: 'x_1980074_enterpri_kb',
    when: 'before',
    action: ['update'],
    order: 100,
    active: true,
    description: 'Increments knowledge article version number and updates revision history on content changes',
    script: updateKbVersion,
});
