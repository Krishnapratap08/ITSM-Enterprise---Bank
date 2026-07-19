import '@servicenow/sdk/global';
import { Acl } from '@servicenow/sdk/core';
import { admin, itil_user, catalog_admin, knowledge_admin, approver, manager, readonly } from '../roles/roles.now';

// =============================================================================
// Employee Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['employee_read'],
    type: 'record',
    table: 'x_1980074_enterpri_employee',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['employee_write'],
    type: 'record',
    table: 'x_1980074_enterpri_employee',
    operation: 'write',
    roles: [manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['employee_create'],
    type: 'record',
    table: 'x_1980074_enterpri_employee',
    operation: 'create',
    roles: [manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['employee_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_employee',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Department Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['dept_read'],
    type: 'record',
    table: 'x_1980074_enterpri_dept',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['dept_write'],
    type: 'record',
    table: 'x_1980074_enterpri_dept',
    operation: 'write',
    roles: [manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['dept_create'],
    type: 'record',
    table: 'x_1980074_enterpri_dept',
    operation: 'create',
    roles: [manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['dept_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_dept',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Catalog Category Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['category_read'],
    type: 'record',
    table: 'x_1980074_enterpri_category',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['category_write'],
    type: 'record',
    table: 'x_1980074_enterpri_category',
    operation: 'write',
    roles: [catalog_admin],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['category_create'],
    type: 'record',
    table: 'x_1980074_enterpri_category',
    operation: 'create',
    roles: [catalog_admin],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['category_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_category',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Catalog Item Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['cat_item_read'],
    type: 'record',
    table: 'x_1980074_enterpri_cat_item',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['cat_item_write'],
    type: 'record',
    table: 'x_1980074_enterpri_cat_item',
    operation: 'write',
    roles: [catalog_admin],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['cat_item_create'],
    type: 'record',
    table: 'x_1980074_enterpri_cat_item',
    operation: 'create',
    roles: [catalog_admin],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['cat_item_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_cat_item',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Incident Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['incident_read'],
    type: 'record',
    table: 'x_1980074_enterpri_incident',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['incident_write'],
    type: 'record',
    table: 'x_1980074_enterpri_incident',
    operation: 'write',
    roles: [itil_user],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['incident_create'],
    type: 'record',
    table: 'x_1980074_enterpri_incident',
    operation: 'create',
    roles: [itil_user],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['incident_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_incident',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Problem Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['problem_read'],
    type: 'record',
    table: 'x_1980074_enterpri_problem',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['problem_write'],
    type: 'record',
    table: 'x_1980074_enterpri_problem',
    operation: 'write',
    roles: [itil_user],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['problem_create'],
    type: 'record',
    table: 'x_1980074_enterpri_problem',
    operation: 'create',
    roles: [itil_user],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['problem_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_problem',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Change Request Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['change_read'],
    type: 'record',
    table: 'x_1980074_enterpri_change',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['change_write'],
    type: 'record',
    table: 'x_1980074_enterpri_change',
    operation: 'write',
    roles: [itil_user],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['change_create'],
    type: 'record',
    table: 'x_1980074_enterpri_change',
    operation: 'create',
    roles: [itil_user],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['change_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_change',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Knowledge Article Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['kb_read'],
    type: 'record',
    table: 'x_1980074_enterpri_kb',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['kb_write'],
    type: 'record',
    table: 'x_1980074_enterpri_kb',
    operation: 'write',
    roles: [knowledge_admin],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['kb_create'],
    type: 'record',
    table: 'x_1980074_enterpri_kb',
    operation: 'create',
    roles: [knowledge_admin],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['kb_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_kb',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Approval Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['approval_read'],
    type: 'record',
    table: 'x_1980074_enterpri_approval',
    operation: 'read',
    roles: [approver, itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['approval_write'],
    type: 'record',
    table: 'x_1980074_enterpri_approval',
    operation: 'write',
    roles: [approver],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['approval_create'],
    type: 'record',
    table: 'x_1980074_enterpri_approval',
    operation: 'create',
    roles: [approver, manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['approval_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_approval',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// SLA Definition Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['sla_read'],
    type: 'record',
    table: 'x_1980074_enterpri_sla',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['sla_write'],
    type: 'record',
    table: 'x_1980074_enterpri_sla',
    operation: 'write',
    roles: [manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['sla_create'],
    type: 'record',
    table: 'x_1980074_enterpri_sla',
    operation: 'create',
    roles: [manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['sla_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_sla',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Assignment Group Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['asgn_grp_read'],
    type: 'record',
    table: 'x_1980074_enterpri_asgn_grp',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['asgn_grp_write'],
    type: 'record',
    table: 'x_1980074_enterpri_asgn_grp',
    operation: 'write',
    roles: [manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['asgn_grp_create'],
    type: 'record',
    table: 'x_1980074_enterpri_asgn_grp',
    operation: 'create',
    roles: [manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['asgn_grp_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_asgn_grp',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Service Request Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['svc_req_read'],
    type: 'record',
    table: 'x_1980074_enterpri_svc_req',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['svc_req_write'],
    type: 'record',
    table: 'x_1980074_enterpri_svc_req',
    operation: 'write',
    roles: [itil_user],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['svc_req_create'],
    type: 'record',
    table: 'x_1980074_enterpri_svc_req',
    operation: 'create',
    roles: [itil_user],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['svc_req_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_svc_req',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});

// =============================================================================
// Notification Registry Table ACLs
// =============================================================================
Acl({
    $id: Now.ID['notif_read'],
    type: 'record',
    table: 'x_1980074_enterpri_notif',
    operation: 'read',
    roles: [itil_user, readonly],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['notif_write'],
    type: 'record',
    table: 'x_1980074_enterpri_notif',
    operation: 'write',
    roles: [manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['notif_create'],
    type: 'record',
    table: 'x_1980074_enterpri_notif',
    operation: 'create',
    roles: [manager],
    adminOverrides: true,
});

Acl({
    $id: Now.ID['notif_delete'],
    type: 'record',
    table: 'x_1980074_enterpri_notif',
    operation: 'delete',
    roles: [admin],
    adminOverrides: true,
});
