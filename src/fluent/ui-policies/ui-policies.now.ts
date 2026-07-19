import '@servicenow/sdk/global';
import { UiPolicy } from '@servicenow/sdk/core';

// Show Resolution Fields - on incident, conditions: state=6
UiPolicy({
    $id: Now.ID['uip_show_resolution_fields'],
    table: 'x_1980074_enterpri_incident',
    shortDescription: 'Show Resolution Fields',
    conditions: 'state=6',
    onLoad: true,
    reverseIfFalse: true,
    active: true,
    actions: [
        { field: 'resolution_code', visible: true, mandatory: true, readOnly: false },
        { field: 'resolution_notes', visible: true, mandatory: true, readOnly: false },
        { field: 'resolved_by', visible: true, mandatory: false, readOnly: false },
    ],
});

// Hide Backout Plan for Standard Changes - on change, conditions: type=standard
UiPolicy({
    $id: Now.ID['uip_hide_backout_standard'],
    table: 'x_1980074_enterpri_change',
    shortDescription: 'Hide Backout Plan for Standard Changes',
    conditions: 'type=standard',
    onLoad: true,
    reverseIfFalse: true,
    active: true,
    actions: [
        { field: 'backout_plan', visible: false, mandatory: false, readOnly: false },
    ],
});

// Make CAB Required for Emergency Changes - on change, conditions: type=emergency
UiPolicy({
    $id: Now.ID['uip_cab_required_emergency'],
    table: 'x_1980074_enterpri_change',
    shortDescription: 'Make CAB Required for Emergency Changes',
    conditions: 'type=emergency',
    onLoad: true,
    reverseIfFalse: true,
    active: true,
    actions: [
        { field: 'cab_required', visible: true, mandatory: true, readOnly: false },
    ],
});

// Show Delivery Fields - on service request, conditions: catalog_item is not empty
UiPolicy({
    $id: Now.ID['uip_show_delivery_fields'],
    table: 'x_1980074_enterpri_svc_req',
    shortDescription: 'Show Delivery Fields',
    conditions: 'catalog_itemISNOTEMPTY',
    onLoad: true,
    reverseIfFalse: true,
    active: true,
    actions: [
        { field: 'delivery_address', visible: true, mandatory: false, readOnly: false },
    ],
});
