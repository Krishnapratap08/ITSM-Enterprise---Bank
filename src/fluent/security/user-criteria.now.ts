import '@servicenow/sdk/global';
import { Record } from '@servicenow/sdk/core';
import { admin, itil_user, catalog_admin, knowledge_admin, approver, manager, readonly } from '../roles/roles.now';

// =============================================================================
// User Criteria (user_criteria)
// =============================================================================
// User Criteria define reusable audience conditions consumed by Service Catalog
// item/category visibility, Knowledge Article visibility, and Service Portal
// content. They are declared here (role-based, field-driven — no scripted
// criteria) so future work can attach them to catalog items
// (`availableFor` / `notAvailableFor`) and knowledge articles
// (`can_read_user_criteria` / `cannot_read_user_criteria`) without having to
// design the audience model from scratch.
//
// Notes:
// - `active: true` is set explicitly on every record — an omitted `active`
//   evaluates to null and is silently skipped by the platform.
// - Each criteria is single-condition (role only), so `match_all` is left at
//   its default (false / OR-logic) since there is nothing to AND against yet.
// - User Criteria cannot restrict `admin` users (the platform bypasses
//   evaluation for admins) — this layer is for audience targeting, not
//   security enforcement. Use ACLs (see acls.now.ts) for real access control.
// =============================================================================

export const ucItilUsers = Record({
    $id: Now.ID['uc_itil_users'],
    table: 'user_criteria',
    data: {
        name: 'ITIL Users',
        active: true,
        role: [itil_user],
    },
});

export const ucCatalogAdmins = Record({
    $id: Now.ID['uc_catalog_admins'],
    table: 'user_criteria',
    data: {
        name: 'Catalog Administrators',
        active: true,
        role: [catalog_admin],
    },
});

export const ucApprovers = Record({
    $id: Now.ID['uc_approvers'],
    table: 'user_criteria',
    data: {
        name: 'Approvers',
        active: true,
        role: [approver],
    },
});

export const ucKnowledgeAdmins = Record({
    $id: Now.ID['uc_knowledge_admins'],
    table: 'user_criteria',
    data: {
        name: 'Knowledge Administrators',
        active: true,
        role: [knowledge_admin],
    },
});

export const ucManagers = Record({
    $id: Now.ID['uc_managers'],
    table: 'user_criteria',
    data: {
        name: 'Managers',
        active: true,
        role: [manager],
    },
});

export const ucReadonly = Record({
    $id: Now.ID['uc_readonly'],
    table: 'user_criteria',
    data: {
        name: 'Read-Only Users',
        active: true,
        role: [readonly],
    },
});

export const ucAdmins = Record({
    $id: Now.ID['uc_admins'],
    table: 'user_criteria',
    data: {
        name: 'Application Administrators',
        active: true,
        role: [admin],
    },
});
