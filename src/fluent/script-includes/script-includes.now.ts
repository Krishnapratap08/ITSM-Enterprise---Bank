import '@servicenow/sdk/global';
import { ScriptInclude } from '@servicenow/sdk/core';

// ITSMUtils - General ITSM utility functions
ScriptInclude({
    $id: Now.ID['ITSMUtils'],
    name: 'ITSMUtils',
    script: Now.include('../../server/script-includes/itsm-utils.js'),
    description: 'General ITSM utility functions for the banking application including priority formatting, business hours checking, and ticket number generation',
    accessibleFrom: 'package_private',
    active: true,
});

// IncidentProcessor - Incident lifecycle management
ScriptInclude({
    $id: Now.ID['IncidentProcessor'],
    name: 'IncidentProcessor',
    script: Now.include('../../server/script-includes/incident-processor.js'),
    description: 'Incident lifecycle management including creation, escalation, resolution, and assignment',
    accessibleFrom: 'package_private',
    active: true,
});

// ApprovalEngine - Multi-level approval workflow logic
ScriptInclude({
    $id: Now.ID['ApprovalEngine'],
    name: 'ApprovalEngine',
    script: Now.include('../../server/script-includes/approval-engine.js'),
    description: 'Multi-level approval workflow logic for service requests and change management',
    accessibleFrom: 'package_private',
    active: true,
});

// SLACalculator - SLA tracking and breach calculation
ScriptInclude({
    $id: Now.ID['SLACalculator'],
    name: 'SLACalculator',
    script: Now.include('../../server/script-includes/sla-calculator.js'),
    description: 'SLA tracking and breach calculation for incident response and resolution times',
    accessibleFrom: 'package_private',
    active: true,
});

// CatalogFulfillment - Service request fulfillment logic
ScriptInclude({
    $id: Now.ID['CatalogFulfillment'],
    name: 'CatalogFulfillment',
    script: Now.include('../../server/script-includes/catalog-fulfillment.js'),
    description: 'Service request fulfillment logic for catalog item processing and task creation',
    accessibleFrom: 'package_private',
    active: true,
});

// NotificationHelper - Email notification helper
ScriptInclude({
    $id: Now.ID['NotificationHelper'],
    name: 'NotificationHelper',
    script: Now.include('../../server/script-includes/notification-helper.js'),
    description: 'Email notification helper for sending incident, approval, and SLA breach notifications',
    accessibleFrom: 'package_private',
    active: true,
});
