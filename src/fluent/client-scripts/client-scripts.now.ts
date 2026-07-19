import '@servicenow/sdk/global';
import { ClientScript } from '@servicenow/sdk/core';

// Incident Form Load - onLoad on incident
ClientScript({
    $id: Now.ID['cs_incident_form_load'],
    name: 'Incident Form Load',
    table: 'x_1980074_enterpri_incident',
    type: 'onLoad',
    uiType: 'all',
    global: true,
    active: true,
    description: 'Configures new incident form with default field values and visibility settings',
    script: Now.include('../../client/incident-onload.js'),
});

// Priority Change Handler - onChange on incident, field: priority
ClientScript({
    $id: Now.ID['cs_priority_change'],
    name: 'Priority Change Handler',
    table: 'x_1980074_enterpri_incident',
    type: 'onChange',
    field: 'priority',
    uiType: 'all',
    global: true,
    active: true,
    description: 'Handles priority field changes to update urgency/impact and show warnings',
    script: Now.include('../../client/priority-change.js'),
});

// Change Request Validation - onSubmit on change
ClientScript({
    $id: Now.ID['cs_change_validation'],
    name: 'Change Request Validation',
    table: 'x_1980074_enterpri_change',
    type: 'onSubmit',
    uiType: 'all',
    global: true,
    active: true,
    description: 'Validates required fields before change request submission',
    script: Now.include('../../client/change-validation.js'),
});

// Service Request Category Filter - onChange on service request, field: catalog_item
ClientScript({
    $id: Now.ID['cs_request_category_filter'],
    name: 'Service Request Category Filter',
    table: 'x_1980074_enterpri_svc_req',
    type: 'onChange',
    field: 'catalog_item',
    uiType: 'all',
    global: true,
    active: true,
    description: 'Filters available options based on selected catalog item',
    script: Now.include('../../client/request-category-filter.js'),
});
