import '@servicenow/sdk/global';
import { EmailNotification } from '@servicenow/sdk/core';

// Incident Created Notification
EmailNotification({
    $id: Now.ID['notif_incident_created'],
    table: 'x_1980074_enterpri_incident',
    name: 'Incident Created',
    description: 'Notifies the assigned user when a new incident is created',
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordInsert: true,
    },
    recipientDetails: {
        recipientFields: ['assigned_to'],
    },
    emailContent: {
        subject: 'New Incident Assigned: ${number} - ${short_description}',
        messageHtml: '<p>A new incident has been assigned to you.</p><p><strong>Number:</strong> ${number}</p><p><strong>Priority:</strong> ${priority}</p><p><strong>Description:</strong> ${short_description}</p>',
    },
});

// Incident Updated Notification
EmailNotification({
    $id: Now.ID['notif_incident_updated'],
    table: 'x_1980074_enterpri_incident',
    name: 'Incident Updated',
    description: 'Notifies the assigned user when an incident is updated',
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordUpdate: true,
    },
    recipientDetails: {
        recipientFields: ['assigned_to'],
    },
    emailContent: {
        subject: 'Incident Updated: ${number} - ${short_description}',
        messageHtml: '<p>An incident assigned to you has been updated.</p><p><strong>Number:</strong> ${number}</p><p><strong>State:</strong> ${state}</p><p><strong>Priority:</strong> ${priority}</p>',
    },
});

// Approval Required Notification
EmailNotification({
    $id: Now.ID['notif_approval_required'],
    table: 'x_1980074_enterpri_approval',
    name: 'Approval Required',
    description: 'Notifies the approver when a new approval request is created',
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordInsert: true,
    },
    recipientDetails: {
        recipientFields: ['approver'],
    },
    emailContent: {
        subject: 'Approval Required: ${document_id}',
        messageHtml: '<p>A new approval request requires your attention.</p><p><strong>Request:</strong> ${document_id}</p><p><strong>State:</strong> ${state}</p><p>Please review and approve or reject this request.</p>',
    },
});

// SLA Breach Warning Notification
EmailNotification({
    $id: Now.ID['notif_sla_breach_warning'],
    table: 'x_1980074_enterpri_incident',
    name: 'SLA Breach Warning',
    description: 'Warns the assigned user when an incident SLA is approaching breach',
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordUpdate: true,
    },
    recipientDetails: {
        recipientFields: ['assigned_to'],
    },
    emailContent: {
        subject: 'SLA Breach Warning: ${number} - ${short_description}',
        messageHtml: '<p><strong>WARNING:</strong> The SLA for this incident is approaching breach.</p><p><strong>Number:</strong> ${number}</p><p><strong>Priority:</strong> ${priority}</p><p>Please take immediate action to resolve this incident.</p>',
        importance: 'high',
    },
});

// Change Approved Notification
EmailNotification({
    $id: Now.ID['notif_change_approved'],
    table: 'x_1980074_enterpri_change',
    name: 'Change Approved',
    description: 'Notifies the assigned user when a change request is approved',
    active: true,
    triggerConditions: {
        generationType: 'engine',
        onRecordUpdate: true,
    },
    recipientDetails: {
        recipientFields: ['assigned_to'],
    },
    emailContent: {
        subject: 'Change Request Approved: ${number} - ${short_description}',
        messageHtml: '<p>Your change request has been approved.</p><p><strong>Number:</strong> ${number}</p><p><strong>Description:</strong> ${short_description}</p><p>You may now proceed with the implementation.</p>',
    },
});
